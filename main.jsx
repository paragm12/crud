import React, {useState, useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {Layers, Users, UserCheck, CalendarClock, Plus, Search, Pencil, Trash2, X, ChevronDown, Building2} from 'lucide-react'
import './style.css'

const key = 'staffly.employees.v1'
const sample = [
  ['Aarav Sharma','Engineering','Frontend Developer'],
  ['Priya Patel','Design','Product Designer'],
  ['Ethan Brooks','Marketing','Marketing Manager','On leave'],
  ['Ananya Rao','Human Resources','HR Specialist'],
  ['Noah Williams','Engineering','Backend Developer'],
  ['Meera Shah','Finance','Financial Analyst'],
  ['Oliver Chen','Design','UX Researcher','On leave'],
  ['Ishaan Gupta','Sales','Account Executive']
].map(([name,department,role,status='Active'],id)=>({
  id,name,department,role,status,email:name.toLowerCase().replace(' ','.')+'@example.com'
}))

function readEmployees(){
  try { return JSON.parse(localStorage.getItem(key)) ?? sample }
  catch { return sample }
}

function App(){
  const [employees,setEmployees] = useState(readEmployees)
  const [query,setQuery] = useState('')
  const [department,setDepartment] = useState('')
  const [status,setStatus] = useState('')
  const [selected,select] = useState(null)
  const [error,setError] = useState('')
  const dialog = useRef(null)
  const departments = [...new Set(employees.map(e=>e.department))].sort()
  const shown = employees.filter(e=>
    (!department || e.department===department) && (!status || e.status===status) &&
    [e.name,e.email,e.role,e.department].some(v=>v.toLowerCase().includes(query.trim().toLowerCase())))
  const active = employees.filter(e=>e.status==='Active').length
  const stats = [['Total employees',employees.length,Users],['Active',active,UserCheck],['On leave',employees.length-active,CalendarClock]]

  function reset(){
    setQuery('')
    setDepartment('')
    setStatus('')
  }
  function open(mode,employee={}){
    setError('')
    select({mode,employee})
    dialog.current.showModal()
  }
  function submit(event){
    event.preventDefault()
    const {mode,employee} = selected
    let next
    if(mode==='Delete'){
      next = employees.filter(e=>e.id!==employee.id)
    } else {
      const values = Object.fromEntries([...new FormData(event.currentTarget)].map(([k,v])=>[k,v.trim()]))
      if(Object.values(values).includes('')) return setError('Please complete all fields.')
      if(employees.some(e=>e.id!==employee.id && e.email.toLowerCase()===values.email.toLowerCase()))
        return setError('Another employee already uses this email.')
      next = mode==='Add' ? [{...values,id:Date.now()},...employees] :
        employees.map(e=>e.id===employee.id ? {...employee,...values} : e)
    }
    try { localStorage.setItem(key,JSON.stringify(next)) }
    catch { return setError('Could not save. Check browser storage permissions and space.') }
    setEmployees(next)
    reset()
    dialog.current.close()
  }

  return <>
    <header><nav><strong><Layers size={28}/> Staffly</strong><span><Users size={17}/> Employees</span><b>AD</b>Admin</nav></header>
    <main>
      <section><div><h1>Employees</h1><p>Manage your team and employee details.</p></div>
        <button className="primary" onClick={()=>open('Add')}><Plus size={19}/>Add employee</button>
      </section>
      <div className="stats">{stats.map(([title,count,Icon])=>
        <article key={title}><i><Icon/></i><div>{title}<strong>{count}</strong></div></article>)}</div>
      <div className="panel">
        <div className="filters">
          <label><Search size={18}/><input type="search" aria-label="Search employees" placeholder="Search employees..." value={query} onChange={e=>setQuery(e.target.value)}/></label>
          <label><Building2 size={16}/><select aria-label="Department" value={department} onChange={e=>setDepartment(e.target.value)}>
            <option value="">All departments</option>{departments.map(d=><option key={d}>{d}</option>)}
          </select><ChevronDown size={16}/></label>
          <label><select aria-label="Status" value={status} onChange={e=>setStatus(e.target.value)}>
            <option value="">All statuses</option><option>Active</option><option>On leave</option>
          </select><ChevronDown size={16}/></label>
        </div>
        <div className="scroll"><table>
          <thead><tr>{['Employee','Department','Job title','Status','Actions'].map(t=><th key={t}>{t}</th>)}</tr></thead>
          <tbody>{shown.map(e=><tr key={e.id}>
            <td><div className="person"><b className={'color'+(e.id%5)}>{e.name.split(/\s+/).slice(0,2).map(n=>n[0]).join('').toUpperCase()}</b>
              <div>{e.name}<small>{e.email}</small></div></div></td>
            <td>{e.department}</td><td>{e.role}</td><td><span className={e.status==='Active'?'active':'leave'}>{e.status}</span></td>
            <td>{[['Edit',Pencil],['Delete',Trash2]].map(([mode,Icon])=>
              <button key={mode} aria-label={mode+' '+e.name} title={mode} onClick={()=>open(mode,e)}><Icon size={16}/></button>)}</td>
          </tr>)}</tbody>
        </table></div>
        {!shown.length && <section>{employees.length ? <>No employees match your filters.<button onClick={reset}>Clear filters</button></> : 'Add your first employee to get started.'}</section>}
        <footer>Showing {shown.length} of {employees.length} employees</footer>
      </div>
    </main>
    <dialog ref={dialog} onClose={()=>select(null)}>
      {selected && <form onSubmit={submit}>
        <section><h2>{selected.mode} employee</h2><button type="button" aria-label="Close" onClick={()=>dialog.current.close()}><X size={20}/></button></section>
        {selected.mode==='Delete' ? <p>Delete {selected.employee.name} from the directory? This cannot be undone.</p> : <>
          {Object.entries({name:'Full name',email:'Email address',department:'Department',role:'Job title'}).map(([field,title])=>
            <label key={field}>{title}<input required name={field} type={field==='email'?'email':'text'} maxLength={100} defaultValue={selected.employee[field]} list={field==='department'?'departments':undefined}/></label>)}
          <datalist id="departments">{departments.map(d=><option key={d}>{d}</option>)}</datalist>
          <label>Status<select name="status" defaultValue={selected.employee.status}><option>Active</option><option>On leave</option></select></label>
        </>}
        {error && <p role="alert">{error}</p>}
        <div><button type="button" onClick={()=>dialog.current.close()}>Cancel</button>
          <button className={selected.mode==='Delete'?'danger':'primary'}>{selected.mode==='Edit'?'Save changes':selected.mode+' employee'}</button></div>
      </form>}
    </dialog>
  </>
}
createRoot(document.getElementById('root')).render(<App/>)
