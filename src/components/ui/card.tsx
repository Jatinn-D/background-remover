import React from "react";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {}

export const Card: React.FC<CardProps> = ({ children, className = "", ...props }) => (
  <div className={`bg-white shadow-md rounded-lg p-4 ${className}`} {...props}>
    {children}
  </div>
);

export const CardHeader: React.FC<CardProps> = ({ children, className = "", ...props }) => (
  <div className={`mb-2 ${className}`} {...props}>{children}</div>
);

export const CardContent: React.FC<CardProps> = ({ children, className = "", ...props }) => (
  <div className={`${className}`} {...props}>{children}</div>
);

export const CardTitle: React.FC<CardProps> = ({ children, className = "", ...props }) => (
  <h3 className={`font-semibold text-lg ${className}`} {...props}>{children}</h3>
);
