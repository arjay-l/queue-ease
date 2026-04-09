// import { useState } from "react";
import { ChevronDown } from "lucide-react";

interface Props extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  labelClass?: string;
  inputClass?: string;
  options: { value: string; label: string }[];
}

export default function Select({ id, label, labelClass, inputClass, options, className, value, onChange, ...props }: Props) {
  // const [selectedValue, setSelectedValue] = useState("");

  // const handleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
  //   setSelectedValue(event.target.value);
  // };

  return (
    <div className={`flex flex-col relative ${className}`}>
      {label && (
        <label htmlFor={id} className={`font-black tracking-wide text-[.7rem] text-zinc-400 font-['Montserrat'] ${labelClass}`}>
          {label}
        </label>
      )}
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={onChange}
          className={`w-full p-4 font-semibold capitalize appearance-none text-zinc-900 placeholder-zinc-400/50 outline-slate-400 ${inputClass}`}
          {...props}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <ChevronDown
          color="var(--color-zinc-400)"
          className="absolute top-1/2 right-5 translate-y-[-50%] pointer-events-none"
        />
      </div>
    </div>
  );
}
