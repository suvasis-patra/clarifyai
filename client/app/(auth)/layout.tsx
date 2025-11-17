import React from "react";

const AuthLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="w-full h-screen flex justify-center items-center bg-white">
      {children}
    </div>
  );
};

export default AuthLayout;
