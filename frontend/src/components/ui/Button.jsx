import clsx from "clsx";

export default function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  ...props
}) {
  const base =
    "inline-flex items-center justify-center rounded-full font-semibold transition-all duration-300 active:scale-95";

  const sizes = {
    sm: "px-5 py-2.5 text-sm",
    md: "px-7 py-3.5 text-base",
    lg: "px-9 py-4 text-lg",
  };

  const variants = {
    primary:
      "bg-[#FFD400] text-black hover:scale-105 hover:shadow-[0_0_40px_rgba(255,212,0,0.35)]",

    secondary:
      "border border-white/10 bg-white/5 text-white hover:border-[#FFD400] hover:bg-white/10",

    ghost:
      "text-white hover:bg-white/5",
  };

  return (
    <button
      className={clsx(
        base,
        sizes[size],
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}