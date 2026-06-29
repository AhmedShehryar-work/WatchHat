import clsx from "clsx";

export default function Card({
  children,
  className = "",
  hover = true,
  ...props
}) {
  return (
    <div
      className={clsx(
        "relative overflow-hidden rounded-[28px]",
        "border border-white/10",
        "bg-white/[0.04]",
        "backdrop-blur-xl",
        "transition-all duration-300",
        hover &&
          "hover:-translate-y-2 hover:border-[#FFD400]/40 hover:bg-white/[0.06]",
        className
      )}
      {...props}
    >
      {/* Glow */}
      <div className="pointer-events-none absolute -top-20 left-1/2 h-40 w-40 -translate-x-1/2 rounded-full bg-[#FFD400]/10 blur-3xl" />

      {/* Content */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}