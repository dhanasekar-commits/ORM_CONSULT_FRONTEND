import Hero from "../shared/components/Hero.jsx";
import About from "../shared/components/About.jsx";
import Services from "../shared/components/Services.jsx";
import Pricing from "../shared/components/Pricing.jsx";
import Testimonials from "../shared/components/Testimonials.jsx";
import FAQ from "../shared/components/FAQ.jsx";
import Contact from "../shared/components/Contact.jsx";

/**
 * HomePage.jsx (Parent)
 * -----------------------
 * Composes the public landing page and owns its content, passing it
 * down to each section as props. Children stay presentational —
 * all copy/data lives here so it's easy to edit in one place.
 */
function HomePage() {
  const heroData = {
    title: "Build & Embed Widgets in Minutes",
    subtitle:
      "ORM Consult lets you create reviews, maps, sitemaps, social scheduling, and more — then drop them into any website with one line of code.",
    ctaLabel: "Get Started Free",
  };

  const aboutData = {
    heading: "Why ORM Consult",
    description:
      "A no-code widget builder for teams who want beautiful, on-brand embeds without writing custom scripts for every site.",
  };

  const servicesData = {
    heading: "What You Can Build",
    items: [
      { title: "Countdown Timer", description: "Drive urgency with live countdowns." },
      { title: "Google Reviews", description: "Showcase social proof automatically." },
      { title: "Business Hours", description: "Display open hours and store status." },
      { title: "Popup", description: "Promote offers at the right moment." },
    ],
  };

  const testimonialsData = {
    heading: "Loved by Teams",
    items: [
      {
        quote: "We embedded our first widget in under five minutes.",
        author: "Product Lead, SaaS Startup",
      },
      {
        quote: "The analytics alone paid for the upgrade.",
        author: "Marketing Manager, Ecommerce Brand",
      },
    ],
  };

  const faqData = {
    heading: "Frequently Asked Questions",
    items: [
      { question: "Does it work on any website?", answer: "Yes — plain HTML, React, Vue, WordPress, Shopify, and more." },
      { question: "Do I need to know how to code?", answer: "No. Widgets are configured visually and embedded with one script tag." },
    ],
  };

  const contactData = {
    heading: "Still Have Questions?",
    description: "Reach out and we'll get back to you within one business day.",
  };

  return (
    <>
      <Hero {...heroData} />
      <About {...aboutData} />
      <Services {...servicesData} />
      <Pricing />
      <Testimonials {...testimonialsData} />
      <FAQ {...faqData} />
      <Contact {...contactData} />
    </>
  );
}

export default HomePage;