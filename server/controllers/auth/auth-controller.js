const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../../models/Users');
const { sendResetEmail } = require('../../helpers/mail');

const registerUser=async(req,res)=>{
  try{
    const {userName,email,password}=req.body;
    if(!userName || !email || !password){
      return res.status(400).json({
        success:false,
        message:'All fields are required'
      })
    }
    const existingUser=await User.findOne({email});
    if(existingUser){
      return res.status(400).json({
        success:false,
        message:'User already exists'
      })
    }
    const hashedPassword=await bcrypt.hash(password,10);
    const newUser=new User({
      userName,
      email,
      password:hashedPassword,
      role: 'user' // Default role
    })
    await newUser.save();
    res.status(201).json({
      success:true,
      message:'User registered successfully',
      user: {
        id: newUser._id,
        userName: newUser.userName,
        email: newUser.email,
        role: newUser.role
      }
    })
  }catch(error){
    console.log('Registration error:', error);
    res.status(500).json({
      success:false,
      message:'Internal server error'
    })
  }
}

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      })
    }

    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET environment variable is not set');
      return res.status(500).json({
        success: false,
        message: 'Server configuration error'
      })
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'User not found'
      })
    }
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid password'
      })
    }
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.cookie('token', token, {
      httpOnly: true,
      secure: true,         // Always true on Render
      sameSite: 'None',     // Important for cross-site cookies
      maxAge: 7 * 24 * 60 * 60 * 1000
    });
    res.status(200).json({
      success: true,
      message: 'Login successful',
      user: {
        id: user._id,
        userName: user.userName,
        email: user.email,
        role: user.role
      }
    })
  } catch (error) {
    console.log('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    })
  }
}

const logout = async (req, res) => {
  try {
    res.clearCookie('token', {
      httpOnly: true,
      secure: true,
      sameSite: 'None',
      path: '/', // path zaroori hai!
    });
    res.status(200).json({
      success: true,
      message: 'Logout successful'
    });
  } catch (error) {
    console.log('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

const authMiddleware=async(req,res,next)=>{
  try{
    const token=req.cookies.token;
    if(!token){
      return res.status(401).json({
        success:false,
        message:'No token provided'
      })
    }
    const decoded=jwt.verify(token,process.env.JWT_SECRET);
    const user=await User.findById(decoded.userId);
    if(!user){
      return res.status(401).json({
        success:false,
        message:'Invalid token'
      })
    }
    req.user=user;
    next();
  }catch(error){
    console.log('Auth middleware error:', error);
    res.status(401).json({
      success:false,
      message:'Invalid token'
    })
  }
}

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, message: 'No account with that email address exists.' });
    }

    // Generate a secure token
    const token = crypto.randomBytes(32).toString('hex');
    
    // Set token and expiry (1 hour)
    user.resetPasswordToken = token;
    user.resetPasswordExpires = Date.now() + 3600000;
    await user.save();

    // Frontend URL
    const clientUrl = process.env.CLIENT_BASE_URL || 'http://localhost:5173';
    const resetUrl = `${clientUrl}/auth/reset-password/${token}`;

    const emailSent = await sendResetEmail(user.email, resetUrl);

    if (emailSent) {
      res.status(200).json({ success: true, message: 'Password reset link has been sent to your email.' });
    } else {
      user.resetPasswordToken = undefined;
      user.resetPasswordExpires = undefined;
      await user.save();
      res.status(500).json({ success: false, message: 'Error sending email. Please try again later.' });
    }
  } catch (error) {
    console.log('Forgot Password error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ success: false, message: 'Password reset token is invalid or has expired.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    user.password = hashedPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.status(200).json({ success: true, message: 'Your password has been successfully reset. You can now log in.' });
  } catch (error) {
    console.log('Reset Password error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

module.exports={registerUser,loginUser,logout,authMiddleware,forgotPassword,resetPassword};


//2:41