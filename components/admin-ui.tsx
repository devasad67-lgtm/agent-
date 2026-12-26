import Link from 'next/link';
import { display, type RecordRow } from '@/lib/admin-data';
export function Metrics({values}:{values:Record<string,string>}){
  return <div className="metrics">{Object.entries(values).map(([label,value])=><div className="metric" key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>;
}
export function Table({records,columns,editor}:{records:RecordRow[];columns:string[];editor?:string}){
  if(!records.length) return <p className="admin-card">No records found.</p>;
  return <div className="admin-table"><table><thead><tr>{columns.map(column=><th key={column} scope="col">{column.replace(/([A-Z])/g,' $1').replace(/^./,letter=>letter.toUpperCase())}</th>)}{editor&&<th scope="col">Record</th>}</tr></thead><tbody>{records.map(row=><tr key={row.id}>{columns.map(column=><td key={column}>{display(row[column])}</td>)}{editor&&<td><Link href={editor+'?id='+row.id}>Open</Link></td>}</tr>)}</tbody></table></div>;
}

