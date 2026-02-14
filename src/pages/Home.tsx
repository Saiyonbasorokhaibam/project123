import Hero from '../components/Hero';
import Features from '../components/Features';
import HowItWorks from '../components/HowItWorks';
import Testimonials from '../components/Testimonials';
import Newsletter from '../components/Newsletter';
import TrustMetrics from '../components/TrustMetrics';
import Terminal from '../components/Terminal';
import Pricing from '../components/Pricing';
import FAQ from '../components/FAQ';

import CTASection from '../components/CTASection';

const Home = () => {
    return (
        <>
            <Hero />
            <TrustMetrics />
            <section id="features">
                <Features />
            </section>
            <section id="how-it-works">
                <HowItWorks />
            </section>
            <section id="terminal">
                <Terminal />
            </section>
            <section id="pricing">
                <Pricing />
            </section>
            <CTASection />
            <section id="testimonials">
                <Testimonials />
            </section>
            <FAQ />
            <Newsletter />
        </>
    );
};

export default Home;
