import { Link } from 'react-router-dom';
const content = {
  About: {eyebrow:'OUR STORY',title:'A simple idea. A smarter solution.',body:'Rent & Return is a customer-to-customer rental community. We connect people who have products to share with people who need those products temporarily. Owners can put underused products to work, while renters can access what they need without committing to buy.',extra:'Rent what you need. Share what you own. Save more together.'},
  Blog: {eyebrow:'THE RENT & RETURN JOURNAL',title:'Ideas for sharing smarter.',body:'Practical guides, product spotlights and useful tips for responsible renting.',items:['Rent or Buy? A Smarter Way to Decide','5 Things to Check Before Renting a Gadget','Turn Unused Products into Extra Income','Rental Spotlight of the Week','How to Prepare a Product Before Renting It Out']},
  FAQ: {eyebrow:'GOOD TO KNOW',title:'Frequently asked questions.',items:[['What is Rent & Return?','A C2C rental platform connecting people who have products to rent with people who need them temporarily.'],['How can I list my product?','Choose the owner option, fill in your contact and product details, add clear photos, then submit. Our team will review the details and contact you.'],['How do I rent a product?','Submit what you need, along with your location and required dates. Confirm price, duration, condition and return terms with the owner before proceeding.'],['How is the rental price decided?','The owner can provide an expected rental price. Confirm the final price and terms with the owner before proceeding.'],['What if an item is damaged?','Contact the owner and Rent & Return support promptly so the issue can be reviewed.']]},
  Help: {eyebrow:'WE ARE HERE TO HELP',title:'Need a hand? Get in touch.',body:'For help with a listing, rental request or website issue, contact the Rent & Return support team.',extra:'rentandreturn23@gmail.com',phone:'86672 72246'}
};
export default function StaticPage({type}) {
  const d=content[type];
  return <main className="static-page"><p className="eyebrow">{d.eyebrow}</p><h1>{d.title}</h1>{d.body && <p className="static-lead">{d.body}</p>}
    {d.extra && <div className="static-highlight">{d.extra}</div>}
    {d.phone && <p className="static-lead">Customer care: <b>{d.phone}</b></p>}
    {d.items && <div className={type==='FAQ'?'faq-list':'blog-list'}>{d.items.map((item,i)=>type==='FAQ'?<details key={i}><summary>{item[0]}</summary><p>{item[1]}</p></details>:<article key={i}><span>0{i+1}</span><h3>{item}</h3><p>Coming soon: practical advice from the Rent & Return community.</p></article>)}</div>}
    <Link className="btn btn-red" to="/">Back to home ↗</Link>
  </main>;
}
