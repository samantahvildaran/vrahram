import { useEffect, useRef, useState } from "react";
import { Bold, Italic, Underline, List, ListOrdered, Heading2, Heading3, Pilcrow, Undo2, Redo2, RemoveFormatting } from "lucide-react";
import { safeRichText } from "@/utils/richText";

export default function RichTextEditor({value, html, onChange, disabled=false, error}: {value:string;html:boolean;onChange:(value:string)=>void;disabled?:boolean;error?:string}) {
 const editor=useRef<HTMLDivElement>(null);
 const last=useRef<string|null>(null);
 const [count,setCount]=useState(0);
 useEffect(()=>{
  if(editor.current && value!==last.current){editor.current.innerHTML=safeRichText(value,html);last.current=value;setCount(editor.current.textContent?.length||0);}
 },[value,html]);
 const publish=()=>{if(!editor.current)return;const clean=safeRichText(editor.current.innerHTML,true);last.current=clean;setCount(editor.current.textContent?.length||0);onChange(clean);};
 const command=(name:string,arg?:string)=>{editor.current?.focus();document.execCommand(name,false,arg);publish();};
 const actions=[
  {label:"متن معمولی",icon:Pilcrow,command:"formatBlock",arg:"p"},
  {label:"تیتر اصلی",icon:Heading2,command:"formatBlock",arg:"h2"},
  {label:"زیرتیتر",icon:Heading3,command:"formatBlock",arg:"h3"},
  {label:"پررنگ",icon:Bold,command:"bold"},{label:"مورب",icon:Italic,command:"italic"},
  {label:"زیرخط",icon:Underline,command:"underline"},{label:"فهرست نشانه‌دار",icon:List,command:"insertUnorderedList"},
  {label:"فهرست شماره‌دار",icon:ListOrdered,command:"insertOrderedList"},
  {label:"حذف قالب‌بندی",icon:RemoveFormatting,command:"removeFormat"},
  {label:"بازگردانی",icon:Undo2,command:"undo"},{label:"انجام دوباره",icon:Redo2,command:"redo"},
 ];
 return <div>
  <label id="about-editor-label" className="mb-2 block text-xs font-semibold text-gray-700 dark:text-gray-300">متن درباره ما <span className="text-[#B68A20]">*</span></label>
  <div className={`overflow-hidden rounded-xl border bg-white dark:bg-[#171717] ${error?"border-red-400":"border-gray-200 focus-within:border-[#B68A20] dark:border-[#343434]"}`}>
   <div role="toolbar" aria-label="قالب‌بندی متن" className="flex flex-wrap gap-1 border-b border-gray-200 bg-[#FAF7EF] p-2 dark:border-[#343434] dark:bg-[#202020]">{actions.map(({label,icon:Icon,command:name,arg})=><button key={label} type="button" disabled={disabled} title={label} aria-label={label} onMouseDown={event=>event.preventDefault()} onClick={()=>command(name,arg)} className="grid h-10 w-10 place-items-center rounded-lg text-[#6A4A14] hover:bg-[#D9B541]/20 focus-visible:outline-2 focus-visible:outline-[#B68A20] disabled:opacity-40 dark:text-[#E9C95D]"><Icon size={18}/></button>)}</div>
   <div ref={editor} contentEditable={!disabled} suppressContentEditableWarning role="textbox" aria-multiline="true" aria-labelledby="about-editor-label" aria-describedby="about-editor-help" aria-invalid={Boolean(error)} dir="rtl" onInput={publish}
    onPaste={event=>{event.preventDefault();document.execCommand("insertText",false,event.clipboardData.getData("text/plain"));publish();}}
    onDrop={event=>event.preventDefault()}
    className="rich-text min-h-72 max-h-[520px] overflow-y-auto p-4 text-sm leading-8 text-gray-800 outline-none dark:text-gray-100"/>
  </div>
  <div id="about-editor-help" className="mt-2 flex flex-wrap justify-between gap-2 text-xs leading-6 text-gray-500"><span>متن را انتخاب کنید و قالب دلخواه را از نوار بالا اعمال کنید. Enter برای پاراگراف جدید.</span><span>{count.toLocaleString("fa-IR")} کاراکتر</span></div>
  {error&&<p role="alert" className="mt-2 text-xs text-red-500">{error}</p>}
 </div>;
}
