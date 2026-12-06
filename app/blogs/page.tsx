"use client";
import Link from "next/link";
import {useLiveBlogs} from "@/lib/useLiveBlogs";
import {PageTitle,Banner} from "@/components/PublicDesign";
export default function BlogsPage(){
 const {posts}=useLiveBlogs();
 return <><PageTitle page="Blogs" title="Property insights" subtitle="Practical guides for smarter real estate decisions."/><div className="mp-container mp-page-stack"><section className="mp-blog-grid">{posts.map(p=><article key={p.slug}><span className="mp-gold-line"/><time className="mp-kicker" dateTime={p.date}>{new Date(p.date+"T12:00:00").toLocaleDateString("en-KE",{day:"numeric",month:"short",year:"numeric"})}</time><h2><Link href={"/blogs/"+p.slug}>{p.title}</Link></h2><p>{p.excerpt}</p><Link href={"/blogs/"+p.slug} className="mp-text-link">Read more →</Link></article>)}</section><Banner title="What would you like to learn next?" description="New articles are added regularly. Suggest a topic for us to cover." href="/contact" label="Get in touch"/></div></>
}
