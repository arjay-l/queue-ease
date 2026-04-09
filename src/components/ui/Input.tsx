interface Props extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  labelClass?: string;
  inputClass?: string;
  error?: string;
  errorClass?: string;
}

export default function Input({ label, labelClass, inputClass, id, className, error, errorClass, ...props }: Props) {
  return (
    <div className={`flex flex-col relative ${className}`}>
      {label && (
        <label htmlFor={id} className={`font-black tracking-wide text-[.7rem] text-zinc-400 font-['Montserrat'] ${labelClass}`}>
          {label}
        </label>
      )}

      <input
        id={id}
        className={` text-zinc-900 placeholder-zinc-400/50 p-4 font-semibold ${error ? "ring-2 ring-red-400 outline-red-400" : "outline-slate-400"} ${inputClass}`}
        {...props}
      />

      {error && (
        <span className={`absolute -bottom-1 translate-y-full text-sm font-medium text-red-400 ${errorClass}`}>
          {error}
        </span>
      )}
    </div>
  );
}
