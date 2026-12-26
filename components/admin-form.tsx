'use client';
import { startTransition, useActionState } from 'react';
import { login, save, type SaveState } from '@/lib/admin-actions';
import type { Field } from '@/lib/admin-spec';
const empty:SaveState={message:''};
export function LoginForm(){
  const [state,action,pending]=useActionState(login,empty);
  return <form action={action} className="form-panel"><h1>Staff sign in</h1><label>Email<input name="email" type="email" autoComplete="username" required/></label><label>Password<input name="password" type="password" autoComplete="current-password" required/></label>{state.message&&<p className="error" role="alert">{state.message}</p>}<button className="button" disabled={pending}>{pending?'Signing in…':'Sign in'}</button></form>;
}
export function AdminForm({section,id,fields,values}:{section:string;id:string;fields:Field[];values:Record<string,string|boolean>}){
  const [state,action,pending]=useActionState(save.bind(null,section,id),empty);
  return <form action={action} className="admin-form" onSubmit={event=>{event.preventDefault();const data=new FormData(event.currentTarget);startTransition(()=>action(data));}}>
    {fields.map(({key,label,type='text',choices,help,required})=>{
      const value=values[key]??'';
      const locked=section==='assignments'&&!!id&&key!=='end';
      return <label key={key} className={type==='textarea'?'wide':undefined}>{label}
        {type==='textarea'?<textarea name={key} defaultValue={String(value)} rows={4} required={required}/>:
          choices?<select name={key} aria-label={label} defaultValue={String(value)||choices[0]}>{choices.map(option=><option key={option}>{option}</option>)}</select>:
          type==='checkbox'?<input type="checkbox" name={key} defaultChecked={value===true}/>:
          <input type={type} name={key} defaultValue={String(value)} min={type==='number'?0:undefined} readOnly={locked} required={required} autoComplete={type==='password'?'new-password':undefined}/>}
        {help&&<small>{help}</small>}
      </label>;
    })}
    {state.message&&<p className="error wide" role="alert">{state.message}</p>}
    <div className="wide"><button className="button" disabled={pending}>{pending?'Saving…':'Save changes'}</button></div>
  </form>;
}

