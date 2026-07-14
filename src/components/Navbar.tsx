import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import logo from "@/assets/logo.png";

const Navbar = () => {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="container mx-auto flex items-center justify-between h-16 px-4">
        <Link to="/" className="flex items-center gap-2">
          <img src={logo} alt="SmartEdu" width={36} height={36} />
          <span className="font-bold text-lg text-foreground">SmartEdu</span>
        </Link>

        <div className="hidden md:flex items-center gap-6">
          <Link to="/" className="text-sm font-medium text-foreground hover:text-primary transition-colors">Home</Link>
          <Link to="/dashboard" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Explore</Link>
          <Link to="/courses" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Courses</Link>
          <Link to="/chatbot" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">AI</Link>
          <Link to="/placements" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">About</Link>
          <Link to="/placements" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Contact Us</Link>
        </div>

        <div className="hidden md:flex items-center gap-2 bg-muted rounded-full px-3 py-1.5">
          <Search className="w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search"
            className="bg-transparent border-none outline-none text-sm w-28 text-foreground placeholder:text-muted-foreground"
          />
        </div>

        <div className="flex items-center gap-3">
          <Link to="/signup">
            <Button variant="ghost" size="sm" className="text-sm font-medium">Sign Up</Button>
          </Link>
          <Link to="/login">
            <Button size="sm" className="text-sm font-medium rounded-full">Login</Button>
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
