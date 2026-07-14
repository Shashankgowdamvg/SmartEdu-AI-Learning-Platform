import { Link } from "react-router-dom";
import { ArrowRight, CirclePlay } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import heroStudents from "@/assets/hero-students.png";

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-background overflow-hidden relative">
      <Navbar />

      {/* Decorative blobs */}
      <div className="blob w-72 h-72 -top-20 -right-20 fixed" />
      <div className="blob w-48 h-48 top-40 left-10 fixed" />
      <div className="blob w-32 h-32 bottom-20 right-40 fixed" />
      <div className="blob w-20 h-20 top-60 right-1/3 fixed" />
      <div className="blob w-16 h-16 bottom-40 left-1/4 fixed" />

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 relative">
        <div className="container mx-auto flex flex-col lg:flex-row items-center gap-12">
          <div className="flex-1 text-center lg:text-left animate-fade-in">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight text-foreground">
              Where{" "}
              <span className="gradient-text">Learning</span>{" "}
              meets{" "}
              <span className="gradient-text">Connections.</span>
            </h1>
            <p className="mt-6 text-muted-foreground text-lg max-w-lg mx-auto lg:mx-0">
              Learn, Connect and Grow. Your AI-powered learning companion to help you succeed.
            </p>
            <div className="mt-8 flex flex-wrap gap-4 justify-center lg:justify-start">
              <Link to="/signup">
                <Button size="lg" className="rounded-full px-8 font-semibold shadow-lg">
                  Let's Start <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>
              <Link to="/courses">
                <Button variant="outline" size="lg" className="rounded-full px-8 font-semibold">
                  Learn More <CirclePlay className="ml-2 w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>

          <div className="flex-1 flex justify-center animate-float">
            <img
              src={heroStudents}
              alt="Students learning together"
              width={800}
              height={600}
              className="max-w-md lg:max-w-lg drop-shadow-xl"
            />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-muted/50">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold text-center text-foreground mb-12">
            Why <span className="gradient-text">SmartEdu</span>?
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { title: "AI-Powered Learning", desc: "Personalized study paths tailored to your learning style with intelligent recommendations.", icon: "🧠" },
              { title: "Smart Placements", desc: "AI matches your skills with the best job opportunities from top companies.", icon: "🎯" },
              { title: "Smart Chatbot", desc: "Get instant help with your studies from our AI-powered virtual tutor.", icon: "🤖" },
            ].map((feature, i) => (
              <div
                key={i}
                className="bg-card rounded-xl p-8 shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-elevated)] transition-shadow border border-border"
              >
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-foreground mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-border">
        <div className="container mx-auto text-center text-muted-foreground text-sm">
          © 2025 SmartEdu. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
