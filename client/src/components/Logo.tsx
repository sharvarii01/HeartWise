export function Logo({ size = 34 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="40" height="40" rx="13" fill="#E7EFEA" />
      <path
        d="M20 30.2C20 30.2 10.5 24.4 10.5 16.9C10.5 13.7 13 11.2 16 11.2C17.8 11.2 19.2 12.2 20 13.5C20.8 12.2 22.2 11.2 24 11.2C27 11.2 29.5 13.7 29.5 16.9C29.5 24.4 20 30.2 20 30.2Z"
        fill="#6F8F7D"
        fillOpacity="0.92"
      />
      <path
        d="M20 26.8C20 23.2 22.1 19.7 25.1 17.8C22.4 18.6 20.5 20.3 19.6 22.4C18.8 20.7 17.2 19.4 15.2 18.8C17.8 20.5 19.3 23.4 20 26.8Z"
        fill="#FBF8F3"
        fillOpacity="0.9"
      />
    </svg>
  );
}
