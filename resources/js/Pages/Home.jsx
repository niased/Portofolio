
import PortfolioLayout from "@/Layouts/PortfolioLayout";
import Hero from "./Home/Hero";
import SelectedWork from "./Home/SelectedWork";
import ComponentShowcase from "./Home/ComponentShowcase";
import BottomCTA from "./Home/BottomCTA";

function Home() {
    return (
        <>
            <Hero />
            <SelectedWork />
            <ComponentShowcase />
            <BottomCTA />
        </>
    );
}

Home.layout = (page) => <PortfolioLayout>{page}</PortfolioLayout>;

export default Home;
