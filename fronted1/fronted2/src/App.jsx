import React, { useState, Suspense, lazy } from 'react';
import { Route, Routes, Navigate, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";
import { checkAuthStatus } from "./store/auth-slice/slice";
import CheckAuth from "./components/common/check-auth";
import ErrorBoundary from "./components/common/error-boundary";
import PageLoader from "./components/common/page-loader";
import AnimatedBackground from "./components/common/animated-background";
import { fetchCartItems } from "./store/shop/cart-slice/index";

// Lazy Loaded Layouts
const Layout = lazy(() => import("./components/auth/Layout"));
const AdminLayout = lazy(() => import("./components/admin-view/layout"));
const ShoppingLayout = lazy(() => import("./components/shopping-view/layout"));

// Lazy Loaded Pages
const AuthLogin = lazy(() => import("./pages/auth/login"));
const AuthRegister = lazy(() => import("./pages/auth/register"));
const ForgotPassword = lazy(() => import("./pages/auth/forgot-password"));
const ResetPassword = lazy(() => import("./pages/auth/reset-password"));
const AdminDashBoard = lazy(() => import("./pages/admin-view/dashboard"));
const AdminFeature = lazy(() => import("./pages/admin-view/features"));
const AdminOrders = lazy(() => import("./pages/admin-view/orders"));
const AdminProducts = lazy(() => import("./pages/admin-view/products"));
const ShoppingHome = lazy(() => import("./pages/shopping-view/home"));
const ShoppingCheckout = lazy(() => import("./pages/shopping-view/checkout"));
const ShoppingListin = lazy(() => import("./pages/shopping-view/listing"));
const ShoppingAccount = lazy(() => import("./pages/shopping-view/account"));
const PaypalReturn = lazy(() => import("./pages/shopping-view/paypal-return"));
const PaypalCancel = lazy(() => import("./pages/shopping-view/paypal-cancel"));
const PaymentSuccess = lazy(() => import("./pages/shopping-view/payment-success"));
const SearchPage = lazy(() => import("./pages/shopping-view/search"));
const Unauth = lazy(() => import("./pages/unauth-page/unauth"));
const Tr = lazy(() => import("./pages/not-found/tr"));
const PublicLandingPage = lazy(() => import("./pages/public-view/landing"));
// Chatbot logic moved to header

function App() {

  // const isAuthenticated=true;
  // const user={
  //   name:"shekhar",
  //   role:"user",
  // };

  // const isAuthenticated=false;
  // const user=null;
  const {user,isAuthenticated,isLoading}=useSelector(state=>state.auth)

 const dispatch=useDispatch();

 useEffect(()=>{
   dispatch(checkAuthStatus());
 },[dispatch])

if(isLoading) return <PageLoader />


  return (
    <ErrorBoundary>
      <div className='flex flex-col min-h-screen bg-transparent animate-fade-in-up relative'>
        <AnimatedBackground />
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Default route - redirect to appropriate page based on auth status */}
            <Route path="/" element={
              isAuthenticated ? <Navigate to="/shop/home" replace /> : <PublicLandingPage />
            } />

            <Route path="/auth" element={<Layout />}>
              <Route path="login" element={<AuthLogin />} />
              <Route path="register" element={<AuthRegister />} />
              <Route path="forgot-password" element={<ForgotPassword />} />
              <Route path="reset-password/:token" element={<ResetPassword />} />
            </Route>

            <Route path="/admin" element={
              <CheckAuth isAuthenticated={isAuthenticated} user={user}>
                <AdminLayout/>
              </CheckAuth>}>
              <Route path="dashboard" element={<AdminDashBoard/>} />
              <Route path="feature" element={<AdminFeature/>} />
              <Route path="orders" element={<AdminOrders/>} />
              <Route path="product" element={<AdminProducts/>} />
            </Route>
            <Route path="/shop" element={
              <CheckAuth isAuthenticated={isAuthenticated} user={user}>
                <ShoppingLayout />
              </CheckAuth>
            }>
              <Route path="home" element={<ShoppingHome />} />
              <Route path="checkout" element={<ShoppingCheckout />} />
              <Route path="listing" element={<ShoppingListin />} />
              <Route path="account" element={<ShoppingAccount />} />
              <Route path="paypal-return" element={<PaypalReturn/>}/>
              <Route path="paypal-cancel" element={<PaypalCancel/>}/>
              <Route path="payment-success" element={<PaymentSuccess/>}/>
              <Route path="search" element={<SearchPage/>}/>
            </Route>

            <Route path="/unauth" element={<Unauth/>}></Route>
            <Route path="*" element={<Tr/>}/>
          </Routes>
        </Suspense>
      </div>
    </ErrorBoundary>
  );
}

export default App;
