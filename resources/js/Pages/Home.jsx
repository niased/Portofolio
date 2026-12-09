import PortfolioLayout from "@/Layouts/PortfolioLayout";
import Hero from "./Home/Hero";
import ComponentShowcase from "./Home/ComponentShowcase";
import BottomCTA from "./Home/BottomCTA";

function Home() {
    return (
        <>
            <Hero />
            <ComponentShowcase />
            <BottomCTA />
        </>
    );
}

Home.layout = (page) => <PortfolioLayout>{page}</PortfolioLayout>;

export default Home;
