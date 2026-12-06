import Link from "next/link";
import Image from "next/image";
export function PageTitle({page,title,subtitle,photo=false}:{page:string;title:string;subtitle:string;photo?:boolean}) {
 return <section className={"mp-page-title"+(photo?" mp-title-photo":"")}><div className="mp-title-copy"><nav aria-label="Breadcrumb" className="mp-kicker"><Link href="/">Home</Link> / {page}</nav><h1>{title}</h1><p>{subtitle}</p></div>{photo&&<div className="mp-title-image"><Image src="/figma/highway.jpg" alt="Mtondia Highway Gardens" fill sizes="40vw" className="object-cover" priority/></div>}</section>
}
export function Banner({title,description,href,label,light=false}:{title:string;description?:string;href:string;label:string;light?:boolean}) {
 return <section className={"mp-banner"+(light?" mp-banner-light":"")}><div><h2>{title}</h2>{description&&<p>{description}</p>}</div><Link className="mp-button" href={href}>{label} →</Link></section>
}
