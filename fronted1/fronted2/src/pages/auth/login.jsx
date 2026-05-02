import { Link, useNavigate } from "react-router-dom";
import { loginFormControls } from "../../config/pt";
import { toast } from "sonner";
import CommonForm from "../../components/common/form";
import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from "react-redux";
import { loginUser } from "@/store/auth-slice/slice";

const initialState = {
  email: '',
  password: ''
}

export default function AuthLogin() {
  const [formData, setFormData] = useState(initialState);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Redux state se auth status lo
  const { isAuthenticated, isLoading } = useSelector(state => state.auth);

  // Login ke baad turant redirect karo
  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      navigate("/shop/home", { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate]);

  function onSubmit() {
    dispatch(loginUser(formData)).then((data) => {
      if (data?.payload?.success) {
        toast.success(data?.payload?.message || 'Login successful');
        // Yahan redirect ki zarurat nahi, useEffect handle karega
      } else {
        toast.error(data?.payload?.message || 'Login failed. Please try again.');
      }
    }).catch((error) => {
      console.error('Login error:', error);
      toast.error('Login failed. Please check your connection and try again.');
    });
  }

  return (
    <div className="w-full space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Welcome Back
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Don't have an account?{" "}
          <Link
            className="font-semibold text-primary hover:text-primary/80 transition-colors"
            to="/auth/register"
          >
            Create one now
          </Link>
        </p>
      </div>
      <CommonForm
        formControls={loginFormControls}
        buttonText="Sign In"
        formData={formData}
        setFormData={setFormData}
        onSubmit={onSubmit}
      />
      <div className="text-center mt-4">
        <Link
          className="text-sm font-medium text-slate-500 hover:text-primary transition-colors"
          to="/auth/forgot-password"
        >
          Forgot your password?
        </Link>
      </div>
    </div>
  );
}