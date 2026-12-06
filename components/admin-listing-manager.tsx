'use client'

import { useState, type FormEvent } from 'react'
import useSWR from 'swr'
import { createClient } from '@/lib/supabase/client'

const fetcher = async (url: string) => {
  const response = await fetch(url)
  const result = await response.json()
  if (!response.ok) throw new Error(result.error)
  return result
}
const sponsorCategories = ['Sugar Mommy', 'Sugar Daddy', 'Life Partner', 'Companionship']
const jobCategories = ['Domestic / Household Work', 'Factory Jobs', 'Elderly Care', 'Office Jobs']
type Item = {
  id: string; display_name?: string; title?: string; country: string; age?: number
  connection_category?: string; category: string; introduction?: string; about?: string
  expectations?: string; interests?: string[]; employer_name?: string; location?: string
  salary?: number; currency?: string; pay_period?: string; short_description?: string
  description?: string; requirements?: string[]; benefits?: string[]; working_hours?: string
  accommodation?: string; contract_duration?: string; application_deadline?: string; image_path?: string
  is_verified: boolean; is_published: boolean; employer_verified?: boolean; is_demo: boolean
}

export function AdminListingManager({ kind }: { kind: 'sponsor' | 'job' }) {
  const { data, error, mutate } = useSWR<{ items: Item[] }>(`/api/admin/listings?kind=${kind}`, fetcher)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const file = form.get('image') as File
    const listingId = crypto.randomUUID()
    setBusy(true); setMessage('')
    try {
      let imagePath: string | undefined
      if (file?.size) imagePath = await uploadImage(file, listingId, kind)
      const body = kind === 'sponsor' ? {
        id: listingId, kind, display_name: form.get('display_name'), country: form.get('country'), age: form.get('age'),
        connection_category: form.get('category'), introduction: form.get('introduction'), about: form.get('about'),
        expectations: form.get('expectations'), interests: String(form.get('interests') ?? '').split(',').map(s => s.trim()).filter(Boolean), photo_path: imagePath,
      } : {
        id: listingId, kind, title: form.get('title'), employer_name: form.get('employer'), country: form.get('country'),
        location: form.get('location'), category: form.get('category'), salary: form.get('salary'), currency: form.get('currency'),
        pay_period: form.get('period'), short_description: form.get('short_description'), description: form.get('description'),
        requirements: String(form.get('requirements') ?? '').split('\n').map(s => s.trim()).filter(Boolean),
        benefits: String(form.get('benefits') ?? '').split('\n').map(s => s.trim()).filter(Boolean),
        working_hours: form.get('hours'), accommodation: form.get('accommodation'), contract_duration: form.get('duration'),
        application_deadline: form.get('deadline') || undefined, image_path: imagePath,
      }
      const response = await fetch('/api/admin/listings', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error ?? 'Could not create listing.')
      formElement.reset(); setMessage('Saved as a private draft. Verify details before publishing.'); await mutate()
    } catch (cause) { setMessage(cause instanceof Error ? cause.message : 'Could not create listing.') }
    finally { setBusy(false) }
  }

  async function uploadImage(file: File, folder: string, type: 'sponsor' | 'job') {
    if (file.size > 5 * 1024 * 1024 || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Use a JPG, PNG, or WebP image under 5 MB.')
    const extension = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg'
    const path = `${folder}/${crypto.randomUUID()}.${extension}`
    const { error } = await createClient().storage.from(type === 'sponsor' ? 'sponsor-photos' : 'job-images').upload(path, file, { contentType: file.type, upsert: false })
    if (error) throw new Error('Image upload failed. Check administrator storage access.')
    return path
  }

  async function update(item: Item, updates: Record<string, unknown>) {
    setMessage('')
    const response = await fetch('/api/admin/listings', { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kind, id: item.id, updates }) })
    const result = await response.json()
    if (!response.ok) { setMessage(result.error ?? 'Update failed.'); return false }
    await mutate()
    return true
  }
  async function edit(event: FormEvent<HTMLFormElement>, item: Item) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const file = form.get('image') as File
    try {
      const photo_path = file?.size ? await uploadImage(file, item.id, kind) : undefined
      const updates = kind === 'sponsor' ? {
        display_name: form.get('display_name'), country: form.get('country'), age: form.get('age'), connection_category: form.get('category'),
        introduction: form.get('introduction'), about: form.get('about'), expectations: form.get('expectations'),
        interests: String(form.get('interests') ?? '').split(',').map(s => s.trim()).filter(Boolean), ...(photo_path ? { photo_path } : {}),
      } : {
        title: form.get('title'), employer_name: form.get('employer'), country: form.get('country'), location: form.get('location'),
        category: form.get('category'), salary: form.get('salary'), currency: form.get('currency'), pay_period: form.get('period'),
        short_description: form.get('short_description'), description: form.get('description'),
        requirements: String(form.get('requirements') ?? '').split('\n').map(s => s.trim()).filter(Boolean),
        benefits: String(form.get('benefits') ?? '').split('\n').map(s => s.trim()).filter(Boolean), working_hours: form.get('hours'),
        accommodation: form.get('accommodation'), contract_duration: form.get('duration'), application_deadline: form.get('deadline') || null,
        ...(photo_path ? { image_path: photo_path } : {}),
      }
      const saved = await update(item, updates)
      if (saved) setMessage('Listing details saved. The listing is unpublished and must be reverified.')
    } catch (cause) { setMessage(cause instanceof Error ? cause.message : 'Could not save edits.') }
  }
  async function remove(item: Item) {
    if (!window.confirm('Delete this listing? Existing applications may prevent deletion.')) return
    const response = await fetch('/api/admin/listings', { method: 'DELETE', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kind, id: item.id }) })
    const result = await response.json()
    if (!response.ok) { setMessage(result.error ?? 'Delete failed.'); return }
    await mutate()
  }

  const fields = kind === 'sponsor' ? <>
    <Field label="Display name" name="display_name" required/><Field label="Country" name="country" required/><Field label="Age (18+)" name="age" type="number" min="18" required/>
    <SelectField label="Connection category" name="category" options={sponsorCategories}/><Field label="Short introduction" name="introduction" required/><Field label="About" name="about" required multiline/>
    <Field label="Interests (comma separated)" name="interests"/><Field label="Expectations and terms" name="expectations" multiline/>
  </> : <>
    <Field label="Job title" name="title" required/><Field label="Employer name" name="employer" required/><Field label="Country" name="country" required/><Field label="Location" name="location" required/>
    <SelectField label="Job category" name="category" options={jobCategories}/><div className="grid gap-3 sm:grid-cols-3"><Field label="Salary" name="salary" type="number" min="0" required/><Field label="Currency" name="currency" defaultValue="TZS" required/><SelectField label="Pay period" name="period" options={['monthly','weekly','hourly']}/></div>
    <Field label="Short summary" name="short_description" required/><Field label="Full job description" name="description" required multiline/><Field label="Requirements (one per line)" name="requirements" multiline/>
    <Field label="Benefits (one per line)" name="benefits" multiline/><Field label="Working hours" name="hours"/><Field label="Accommodation" name="accommodation"/><Field label="Contract duration" name="duration"/><Field label="Application deadline" name="deadline" type="date"/>
  </>

  return <div className="grid gap-8 xl:grid-cols-[.9fr_1.1fr]">
    <form onSubmit={submit} className="flex flex-col gap-4 border border-white/10 bg-[#151515] p-5 md:p-7"><h2 className="font-serif text-2xl">Add {kind === 'sponsor' ? 'profile' : 'job'} draft</h2><p className="text-xs leading-5 text-white/45">New records are private until verified and published. Only real, consenting adults and checked employers may go live.</p>{fields}<ImageField/>{message&&<p role="status" className="text-xs text-[#f0d9a0]">{message}</p>}<button disabled={busy} className="h-12 bg-[#d6b56d] text-[10px] font-semibold tracking-[.16em] text-[#080808] disabled:opacity-50">{busy?'SAVING…':'SAVE AS DRAFT'}</button></form>
    <section><div className="flex items-end justify-between"><div><p className="text-[10px] uppercase tracking-[.2em] text-[#d6b56d]">Moderation</p><h2 className="mt-2 font-serif text-2xl">Current listings</h2></div><span className="text-xs text-white/40">{data?.items.length??'—'}</span></div>{(error||message)&&<p role="status" className="mt-3 text-xs text-[#f0d9a0]">{error?.message??message}</p>}
      <div className="mt-4 flex flex-col gap-3">{data?.items.map(item=><article key={item.id} className="border border-white/10 bg-[#151515] p-5"><div className="flex items-start justify-between gap-4"><div><h3 className="font-serif text-xl">{item.display_name??item.title}</h3><p className="mt-1 text-xs text-white/45">{item.country} · {item.connection_category??item.category}{item.is_demo?' · DEMO':''}</p></div><span className="border border-white/10 px-2.5 py-1 text-[9px] text-[#f0d9a0]">{item.is_published?'Published':item.is_verified?'Verified draft':'Unverified'}</span></div>
        <details className="mt-4 border-t border-white/10 pt-4"><summary className="cursor-pointer text-[10px] text-white/60">Edit listing details</summary><form onSubmit={event=>void edit(event,item)} className="mt-4 flex flex-col gap-3">{kind==='sponsor'?<><Field label="Display name" name="display_name" defaultValue={item.display_name}/><Field label="Country" name="country" defaultValue={item.country}/><Field label="Age" name="age" type="number" min="18" defaultValue={String(item.age??18)}/><SelectField label="Category" name="category" options={sponsorCategories} defaultValue={item.connection_category}/><Field label="Introduction" name="introduction" defaultValue={item.introduction}/><Field label="About" name="about" multiline defaultValue={item.about}/><Field label="Interests (comma separated)" name="interests" defaultValue={item.interests?.join(', ')}/><Field label="Expectations" name="expectations" multiline defaultValue={item.expectations}/></>:<><Field label="Job title" name="title" defaultValue={item.title}/><Field label="Employer" name="employer" defaultValue={item.employer_name}/><Field label="Country" name="country" defaultValue={item.country}/><Field label="Location" name="location" defaultValue={item.location}/><SelectField label="Category" name="category" options={jobCategories} defaultValue={item.category}/><div className="grid gap-3 sm:grid-cols-3"><Field label="Salary" name="salary" type="number" min="0" defaultValue={String(item.salary??0)}/><Field label="Currency" name="currency" defaultValue={item.currency}/><SelectField label="Period" name="period" options={['monthly','weekly','hourly']} defaultValue={item.pay_period}/></div><Field label="Short summary" name="short_description" defaultValue={item.short_description}/><Field label="Description" name="description" multiline defaultValue={item.description}/><Field label="Requirements (one per line)" name="requirements" multiline defaultValue={item.requirements?.join('\n')}/><Field label="Benefits (one per line)" name="benefits" multiline defaultValue={item.benefits?.join('\n')}/><Field label="Working hours" name="hours" defaultValue={item.working_hours}/><Field label="Accommodation" name="accommodation" defaultValue={item.accommodation}/><Field label="Contract duration" name="duration" defaultValue={item.contract_duration}/><Field label="Deadline" name="deadline" type="date" defaultValue={item.application_deadline}/></>}<ImageField/><button className="h-10 border border-[#d6b56d]/40 text-[10px] text-[#f0d9a0]">SAVE EDITS</button></form></details>
        <div className="mt-4 flex flex-wrap gap-2">{!item.is_verified&&<button onClick={()=>void update(item,{is_verified:true,...(kind==='job'?{employer_verified:true}:{})})} className="border border-white/15 px-3 py-2 text-[10px] text-white/70">Mark verified</button>}{item.is_verified&&!item.is_published&&<button onClick={()=>void update(item,{is_published:true})} className="border border-[#d6b56d]/40 px-3 py-2 text-[10px] text-[#f0d9a0]">Publish</button>}{item.is_published&&<button onClick={()=>void update(item,{is_published:false})} className="border border-white/15 px-3 py-2 text-[10px] text-white/70">Unpublish</button>}<button onClick={()=>void remove(item)} className="ml-auto border border-red-300/20 px-3 py-2 text-[10px] text-red-200/70">Delete</button></div>
      </article>)}{!data?.items.length&&!error&&<p className="border border-white/10 p-8 text-center text-sm text-white/45">No records yet.</p>}</div>
    </section>
  </div>
}

function ImageField(){return <label className="flex flex-col gap-2 text-xs text-white/60">Listing image<input name="image" type="file" accept="image/png,image/jpeg,image/webp" className="text-xs file:mr-3 file:border-0 file:bg-[#d6b56d] file:px-3 file:py-2 file:text-[10px] file:font-semibold file:text-[#080808]"/></label>}
function Field({label,name,type='text',required=false,multiline=false,min,defaultValue}:{label:string;name:string;type?:string;required?:boolean;multiline?:boolean;min?:string;defaultValue?:string}){return <label className="flex flex-col gap-2 text-xs text-white/60">{label}{multiline?<textarea name={name} required={required} defaultValue={defaultValue} rows={4} className="border border-white/15 bg-[#0b0b0b] px-3 py-3 text-sm text-white outline-none focus:border-[#d6b56d]"/>:<input name={name} type={type} min={min} defaultValue={defaultValue} required={required} className="h-11 border border-white/15 bg-[#0b0b0b] px-3 text-sm text-white outline-none focus:border-[#d6b56d]"/>}</label>}
function SelectField({label,name,options,defaultValue}:{label:string;name:string;options:string[];defaultValue?:string}){return <label className="flex flex-col gap-2 text-xs text-white/60">{label}<select name={name} defaultValue={defaultValue??options[0]} required className="h-11 border border-white/15 bg-[#0b0b0b] px-3 text-sm text-white outline-none focus:border-[#d6b56d]">{options.map(value=><option key={value}>{value}</option>)}</select></label>}
