"use client";

import React from "react";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "elevated" | "outlined";
  padding?: "none" | "sm" | "md" | "lg";
  hoverable?: boolean;
}

export function Card({
  children,
  variant = "default",
  padding = "md",
  hoverable = false,
  className = "",
  style,
  ...props
}: CardProps) {
  const variantStyles = {
    default: "bg-white rounded-xl border border-slate-200 p-6",
    elevated: "bg-white rounded-xl border border-slate-200 shadow-sm p-6 hover:shadow-md transition-shadow",
    outlined: "bg-white rounded-xl border-2 border-slate-200 p-6 hover:shadow-sm hover:border-primary-200 transition-shadow",
  };

  const paddingStyles = {
    none: "",
    sm: "p-3",
    md: "p-6",
    lg: "p-8",
  };

  const hoverStyle = hoverable
    ? "transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 cursor-pointer"
    : "";

  return (
    <div
      className={`
        ${variantStyles[variant]}
        ${paddingStyles[padding]}
        ${hoverStyle}
        ${className}
      `}
      style={style}
      {...props}
    >
      {children}
    </div>
  );
}

export interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export function CardHeader({ title, subtitle, action, className = "", ...props }: CardHeaderProps) {
  return (
    <div className={`flex items-start justify-between gap-4 mb-4 ${className}`} {...props}>
      <div>
        <h3 className="text-lg font-medium text-slate-900">{title}</h3>
        {subtitle && (
          <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>
        )}
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  );
}

export function CardContent({ children, className = "", ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={className} {...props}>{children}</div>;
}

export function CardFooter({ children, className = "", ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`flex items-center gap-3 pt-4 border-t border-slate-200 rounded-b ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
