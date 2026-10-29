import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";

type Props={label?:string;error?:string;hint?:string;multiline?:boolean}&InputHTMLAttributes<HTMLInputElement>&TextareaHTMLAttributes<HTMLTextAreaElement>;
export default function FormField({label,error,hint,multiline,className="",...props}:Props){
 const styles=`w-full rounded-xl border bg-white px-3.5 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 dark:bg-[#171717] dark:text-gray-100 dark:placeholder:text-gray-600 ${error?'border-red-400 ring-4 ring-red-500/10':'border-gray-200 focus:border-[#B68A20] focus:ring-4 focus:ring-[#D9B541]/10 dark:border-[#343434] dark:focus:border-[#D9B541]'} ${className}`;
 return <label className="block">{label&&<span className="mb-1.5 block text-xs font-semibold text-gray-700 dark:text-gray-300">{label}{props.required&&<b className="mr-1 text-[#B68A20]">*</b>}</span>}{multiline?<textarea {...props as TextareaHTMLAttributes<HTMLTextAreaElement>} className={styles}/>:<input {...props as InputHTMLAttributes<HTMLInputElement>} className={styles}/>} {error?<span className="mt-1.5 block text-xs text-red-500">{error}</span>:hint?<span className="mt-1.5 block text-xs text-gray-500">{hint}</span>:null}</label>
}
