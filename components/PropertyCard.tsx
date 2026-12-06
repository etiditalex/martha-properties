import Link from "next/link";
import Image from "next/image";
import type { LandListing } from "@/lib/listings";

const designPhotos: Record<string,string> = {
 "https://res.cloudinary.com/dyfnobo9r/image/upload/v1773648044/Mtondia_Highway_Gardens_2_lqfmi1.jpg":"/figma/highway.jpg",
 "https://res.cloudinary.com/dyfnobo9r/image/upload/v1773648241/Msabaha_Phase_6_lo7mb3.jpg":"/figma/msabaha.jpg",
 "https://res.cloudinary.com/dyfnobo9r/image/upload/v1773648240/Bofa_Phase_21_xx314u.jpg":"/figma/bofa.jpg",
 "https://res.cloudinary.com/dyfnobo9r/image/upload/v1773648243/Tezo_10_rtfk8u.jpg":"/figma/rafiki.jpg",
};
export function PropertyCard({listing, enquiry = false}: {listing: LandListing; enquiry?: boolean}) {
  const href = "/for-sale/" + listing.slug;
  return <article className="mp-property">
    <Link href={href} className="mp-property-photo"><Image src={designPhotos[listing.image] ?? listing.image} alt={listing.title} fill sizes="(min-width:1024px) 24vw,(min-width:600px) 50vw,100vw" className="object-cover"/></Link>
    <div className="mp-property-copy">
      <p className="mp-muted mp-small">{listing.location}</p>
      <h3><Link href={href}>{listing.title}</Link></h3>
      <p className="mp-muted mp-small">{listing.plotSize}</p>
      <strong className="mp-price">{listing.price}</strong>
      <p className="mp-muted mp-small">Deposit {listing.deposit}</p>
      <div className="mp-card-links"><Link href={href}>View details →</Link>{enquiry && <Link href={"/contact?property="+encodeURIComponent(listing.slug)}>Enquire →</Link>}</div>
    </div>
  </article>;
}
