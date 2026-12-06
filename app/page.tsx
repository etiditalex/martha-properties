"use client";
import {useState} from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {useLiveListings} from "@/lib/useLiveListings";
import {PropertyCard} from "@/components/PropertyCard";
import {GoogleReviewsSection} from "@/components/GoogleReviewsSection";
import {ContactContent} from "@/components/ContactContent";
const reasons = [
 ["Wide range of properties","Explore land, homes and investment opportunities nurtured for your goals."],
 ["Financing made easier","Get guidance on payment plans and financing options."],
 ["Trusted by clients","Real guidance, repeat buyers and referrals."],
 ["Partnership approach","We're with you before, during and after purchase."],
 ["Transparent process","Clear documentation, site visits and honest communication."],
 ["Prime locations","Strategic projects along the coast and in Kenya."]
];
export default function HomePage(){
 const listings=useLiveListings(), router=useRouter();
 const [location,setLocation]=useState("all"),[type,setType]=useState("all"),[budget,setBudget]=useState("");
 function search(e:React.FormEvent){e.preventDefault(); const q=new URLSearchParams({location,propertyType:type,maxPrice:budget});router.push("/for-sale?"+q.toString());}
 return <>
 <section className="mp-home-hero">
 <div className="mp-hero-copy"><p className="mp-kicker">Martha Properties / Real estate in Kenya</p><h1>Start your<br/>story here.</h1><p>Whether you’re buying, selling, renting or investing, find the right place with professional guidance every step of the way.</p><div className="mp-hero-actions"><Link href="/booking" className="mp-button mp-button-dark">Book a viewing →</Link><Link href="/for-sale" className="mp-text-link">Explore our properties →</Link></div></div>
 <div className="mp-hero-photo"><Image src="/figma/highway.jpg" fill sizes="(min-width:768px) 50vw,100vw" priority alt="Aerial view of Mtondia Highway Gardens" className="object-cover"/><span>Mtondia, Kilifi<br/>Explore coastal land</span></div>
 <form className="mp-hero-search" onSubmit={search}>
 <label>Location<select value={location} onChange={e=>setLocation(e.target.value)}><option value="all">Choose an area</option>{[...new Set(listings.map(l=>l.location))].map(l=><option key={l}>{l}</option>)}</select></label>
 <label>Property type<select value={type} onChange={e=>setType(e.target.value)}><option value="all">Select property type</option>{[...new Set(listings.map(l=>l.type))].map(t=><option key={t}>{t}</option>)}</select></label>
 <label>Budget<select value={budget} onChange={e=>setBudget(e.target.value)}><option value="">Choose price range</option>{[750000,1000000,1500000,2000000].map(b=><option key={b} value={b}>Up to KES {b.toLocaleString()}</option>)}</select></label>
 <button className="mp-button" type="submit">Explore properties →</button>
 </form><p className="mp-hero-foot">Land · Homes · Investment opportunities</p>
 </section>
 <div className="mp-container mp-home-stack">
 <section className="mp-listings"><div className="mp-section-top"><div><p className="mp-kicker">Find your next investment</p><h2>Featured properties</h2></div><Link href="/for-sale">Explore all properties →</Link></div><div className="mp-property-grid">{listings.map(l=><PropertyCard key={l.id} listing={l}/>)}</div><p className="mp-terms">Balance terms are available in each property’s details.</p></section>
 <section className="mp-reasons"><h2>Why Martha Properties?</h2><p className="mp-muted">Real estate made personal, transparent and purposeful.</p><div className="mp-values-grid">{reasons.map(([title,copy],i)=><article key={title}><span>{String(i+1).padStart(2,"0")}</span><div><h3>{title}</h3><p>{copy}</p></div></article>)}</div></section>
 <section className="mp-founder"><div className="mp-founder-photo"><Image src="/figma/founder.jpg" alt="Martha Jael, founder" fill sizes="(min-width:768px) 35vw,100vw" className="object-cover"/></div><div className="mp-founder-copy"><p className="mp-kicker">From the founder</p><h2>A message from<br/> Martha Jael</h2><p>My mission is to provide exceptional real estate services and help you achieve your real estate goals with confidence and peace of mind.</p><p className="mp-small mp-muted">Martha Jael · Real Estate Consultant & Founder</p><Link href="/about" className="mp-button mp-button-dark">Read more about us →</Link></div></section>
 <section className="mp-ready"><div><p className="mp-kicker">Let’s get you started</p><h2>Ready to find your place?</h2><p>Get in touch for a no-obligation chat. Tell us your goals and we’ll help you move forward.</p><div className="mp-hero-actions"><Link className="mp-button" href="/contact">Contact us →</Link><Link href="/booking">Book a viewing →</Link></div></div><div className="mp-ready-photo"><Image src="/figma/site.jpg" alt="Coastal property site" fill sizes="50vw" className="object-cover"/></div></section>
 <div className="mp-reviews"><GoogleReviewsSection/></div>
 <details className="mp-home-enquiry"><summary>Send a message</summary><ContactContent embedded/></details>
 </div></>;
}
