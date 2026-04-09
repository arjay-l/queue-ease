interface Props extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  startIco?: React.ReactNode;
  endIco?: React.ReactNode;
  topIco?: React.ReactNode;
  value?: string;
}

export default function Button({startIco, endIco, topIco, value, className, ...props}: Props) {
  return (
    <>
      <button className={`flex ${topIco && "flex-col"} justify-center items-center gap-4 w-full cursor-pointer duration-200 ${className}`} {...props}>{topIco}{startIco}{value}{endIco}</button>
    </>
  );
}
