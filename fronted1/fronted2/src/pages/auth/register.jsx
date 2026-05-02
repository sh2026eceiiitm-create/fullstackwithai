import { Link, useNavigate } from "react-router-dom";
import { registerFormControls } from "../../config/pt";

import CommonForm from "../../components/common/form";

import { useState } from 'react';
import { useDispatch } from "react-redux";
import { registerUser } from '../../store/auth-slice/slice';
import { toast } from "sonner";



const initialState={
  userName:'',
  email:'',
  password:''
}
 export default function AuthRegister() {
 
  const [formData, setFormData] = useState(initialState);
  const dispatch=useDispatch();
  const navigate=useNavigate();
  
function onSubmit(){
//console.log(formData);
//event.preventDefault();
dispatch(registerUser(formData)).then((data)=>{
  if(data?.payload?.success) {
    
    toast.success(data?.payload.message);

    navigate('/auth/login')
  }
  else{
    toast.error(data?.payload.message);

  }
});
}

    return (
    <div className="w-full space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Create Account
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Already have an account?{" "}
          <Link
            className="font-semibold text-primary hover:text-primary/80 transition-colors"
            to="/auth/login"
          >
            Sign in
          </Link>
        </p>
      </div>
      <CommonForm
        formControls={registerFormControls}
        buttonText="Sign Up"
        formData={formData}
        setFormData={setFormData}
        onSubmit={onSubmit}
      />
    </div>
  );
}
