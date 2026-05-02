import React from 'react'
import { Outlet } from 'react-router-dom'

export default function Layout() {
  return (
    <div className='flex min-h-screen w-full font-sans'>
      {/* Left Panel: High Fashion Image */}
      <div 
        className='hidden lg:flex flex-col items-center justify-center w-1/2 px-12 bg-cover bg-center relative'
        style={{ backgroundImage: "url('/auth-bg.png')" }}
      >
        <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"></div>
        <div className='relative z-10 max-w-md space-y-6 text-center'>
          <h1 className='text-5xl font-extrabold tracking-tight text-white drop-shadow-lg'>
            Fashion for the Whole Family
          </h1>
          <p className="text-lg text-slate-200 drop-shadow-md">
            Discover premium collections tailored for every generation. Quality, comfort, and style guaranteed.
          </p>
        </div>
      </div>
      
      {/* Right Panel: Auth Form */}
      <div className='flex flex-1 items-center justify-center bg-slate-50 px-4 py-12 sm:px-6 lg:px-8'>
        <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-xl border border-slate-100">
          <Outlet/>
        </div>
      </div>
    </div>
  )
}
