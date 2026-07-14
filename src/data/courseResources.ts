export type CourseResource = {
  title: string;
  desc: string;
  url: string;
  icon: "doc" | "video" | "forum" | "cheatsheet" | "exercise" | "project";
};

// Map course titles (lowercase) to curated real resources
const resourceMap: Record<string, CourseResource[]> = {
  "web development with react": [
    { title: "React Official Docs", desc: "The official React documentation with interactive examples", url: "https://react.dev", icon: "doc" },
    { title: "React Tutorial – freeCodeCamp", desc: "Full React course on YouTube (12 hours)", url: "https://www.youtube.com/watch?v=bMknfKXIFA8", icon: "video" },
    { title: "Reactiflux Discord", desc: "Active Discord community for React developers", url: "https://www.reactiflux.com", icon: "forum" },
    { title: "React Cheat Sheet", desc: "Quick reference for React hooks, components & patterns", url: "https://devhints.io/react", icon: "cheatsheet" },
    { title: "React Practice – Codecademy", desc: "Interactive React exercises and projects", url: "https://www.codecademy.com/learn/react-101", icon: "exercise" },
    { title: "Build Projects – Frontend Mentor", desc: "Real-world frontend challenges to practice React", url: "https://www.frontendmentor.io", icon: "project" },
  ],
  "introduction to python": [
    { title: "Python Official Docs", desc: "Comprehensive Python language reference and tutorials", url: "https://docs.python.org/3/tutorial/", icon: "doc" },
    { title: "Python for Beginners – freeCodeCamp", desc: "Full Python course for beginners (4.5 hours)", url: "https://www.youtube.com/watch?v=rfscVS0vtbw", icon: "video" },
    { title: "r/learnpython – Reddit", desc: "Supportive Reddit community for Python learners", url: "https://www.reddit.com/r/learnpython/", icon: "forum" },
    { title: "Python Cheat Sheet", desc: "Quick reference for Python syntax and built-in functions", url: "https://www.pythoncheatsheet.org", icon: "cheatsheet" },
    { title: "Python Exercises – W3Schools", desc: "Practice Python with interactive exercises", url: "https://www.w3schools.com/python/python_exercises.asp", icon: "exercise" },
    { title: "Project Ideas – Real Python", desc: "Beginner-friendly Python project tutorials", url: "https://realpython.com/tutorials/projects/", icon: "project" },
  ],
  "data science & machine learning": [
    { title: "Scikit-learn Documentation", desc: "Official docs for the most popular ML library in Python", url: "https://scikit-learn.org/stable/user_guide.html", icon: "doc" },
    { title: "ML Course – Andrew Ng (Stanford)", desc: "The legendary machine learning course on YouTube", url: "https://www.youtube.com/playlist?list=PLkDaE6sCZn6FNC6YRfRQc_FbeQrF8BwGI", icon: "video" },
    { title: "Kaggle Community", desc: "Data science community with competitions, datasets & discussions", url: "https://www.kaggle.com/discussion", icon: "forum" },
    { title: "ML Cheat Sheet – Stanford", desc: "Quick reference for ML algorithms and concepts", url: "https://stanford.edu/~shervine/teaching/cs-229/", icon: "cheatsheet" },
    { title: "Kaggle Learn", desc: "Free micro-courses on pandas, ML, deep learning and more", url: "https://www.kaggle.com/learn", icon: "exercise" },
    { title: "End-to-End ML Projects", desc: "Build complete ML projects from data to deployment", url: "https://machinelearningmastery.com/start-here/", icon: "project" },
  ],
  "data science fundamentals": [
    { title: "Pandas Documentation", desc: "Official guide to the Python data analysis library", url: "https://pandas.pydata.org/docs/getting_started/", icon: "doc" },
    { title: "Data Science Full Course – freeCodeCamp", desc: "Complete data science course for beginners", url: "https://www.youtube.com/watch?v=ua-CiDNNj30", icon: "video" },
    { title: "r/datascience – Reddit", desc: "Community discussions on data science careers & tools", url: "https://www.reddit.com/r/datascience/", icon: "forum" },
    { title: "NumPy & Pandas Cheat Sheet", desc: "Quick reference for data manipulation with Python", url: "https://www.datacamp.com/cheat-sheet/numpy-cheat-sheet-data-analysis-in-python", icon: "cheatsheet" },
    { title: "DataCamp Practice", desc: "Hands-on exercises in Python, R, SQL for data science", url: "https://www.datacamp.com/practice", icon: "exercise" },
    { title: "Data Analysis Projects", desc: "Real-world data analysis project walkthroughs", url: "https://www.kaggle.com/datasets", icon: "project" },
  ],
  "full stack javascript": [
    { title: "MDN Web Docs – JavaScript", desc: "The definitive JavaScript reference from Mozilla", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide", icon: "doc" },
    { title: "Full Stack Open (Helsinki)", desc: "Free, comprehensive full-stack course with React & Node", url: "https://fullstackopen.com/en/", icon: "video" },
    { title: "Stack Overflow – JavaScript", desc: "Q&A community for JavaScript developers", url: "https://stackoverflow.com/questions/tagged/javascript", icon: "forum" },
    { title: "JavaScript Cheat Sheet", desc: "ES6+ syntax, array methods, async/await quick reference", url: "https://devhints.io/es6", icon: "cheatsheet" },
    { title: "JavaScript.info", desc: "Modern JavaScript tutorial with interactive tasks", url: "https://javascript.info", icon: "exercise" },
    { title: "The Odin Project", desc: "Full-stack JavaScript curriculum with real projects", url: "https://www.theodinproject.com/paths/full-stack-javascript", icon: "project" },
  ],
  "mobile app development": [
    { title: "React Native Official Docs", desc: "Build native mobile apps using React and JavaScript", url: "https://reactnative.dev/docs/getting-started", icon: "doc" },
    { title: "React Native Course – Academind", desc: "Complete React Native crash course on YouTube", url: "https://www.youtube.com/watch?v=VozPNrt-LfE", icon: "video" },
    { title: "Expo Community Forums", desc: "Community support for React Native & Expo developers", url: "https://forums.expo.dev", icon: "forum" },
    { title: "React Native Cheat Sheet", desc: "Quick reference for React Native components & APIs", url: "https://devhints.io/react-native", icon: "cheatsheet" },
    { title: "React Native Exercises", desc: "Hands-on coding challenges for mobile development", url: "https://www.codecademy.com/learn/learn-react-native", icon: "exercise" },
    { title: "Build a Mobile App", desc: "Step-by-step guide to building your first mobile app", url: "https://reactnative.dev/docs/tutorial", icon: "project" },
  ],
  "database design & sql": [
    { title: "PostgreSQL Documentation", desc: "Official PostgreSQL docs – the world's most advanced open-source DB", url: "https://www.postgresql.org/docs/current/tutorial.html", icon: "doc" },
    { title: "SQL Tutorial – freeCodeCamp", desc: "Full SQL course for beginners on YouTube", url: "https://www.youtube.com/watch?v=HXV3zeQKqGY", icon: "video" },
    { title: "r/SQL – Reddit", desc: "Community for SQL learners and database professionals", url: "https://www.reddit.com/r/SQL/", icon: "forum" },
    { title: "SQL Cheat Sheet", desc: "Quick reference for SQL queries, joins, and functions", url: "https://devhints.io/mysql", icon: "cheatsheet" },
    { title: "SQLBolt – Interactive Exercises", desc: "Learn SQL interactively with progressive lessons", url: "https://sqlbolt.com", icon: "exercise" },
    { title: "SQL Murder Mystery", desc: "Solve a mystery while practicing SQL queries", url: "https://mystery.knightlab.com", icon: "project" },
  ],
  "cloud computing with aws": [
    { title: "AWS Documentation", desc: "Official AWS docs covering all cloud services", url: "https://docs.aws.amazon.com", icon: "doc" },
    { title: "AWS Cloud Practitioner – freeCodeCamp", desc: "Full AWS certification prep course on YouTube", url: "https://www.youtube.com/watch?v=SOTamWNgDKc", icon: "video" },
    { title: "r/aws – Reddit", desc: "Reddit community for AWS users and cloud engineers", url: "https://www.reddit.com/r/aws/", icon: "forum" },
    { title: "AWS Cheat Sheets", desc: "Quick reference guides for key AWS services", url: "https://tutorialsdojo.com/aws-cheat-sheets/", icon: "cheatsheet" },
    { title: "AWS Skill Builder", desc: "Free official AWS training and hands-on labs", url: "https://skillbuilder.aws", icon: "exercise" },
    { title: "AWS Projects for Beginners", desc: "Step-by-step tutorials for building on AWS", url: "https://aws.amazon.com/getting-started/hands-on/", icon: "project" },
  ],
  "cybersecurity essentials": [
    { title: "OWASP Foundation", desc: "The definitive resource for web application security", url: "https://owasp.org/www-project-web-security-testing-guide/", icon: "doc" },
    { title: "Cybersecurity Course – freeCodeCamp", desc: "Complete cybersecurity certification course", url: "https://www.youtube.com/watch?v=U_P23SqJaDc", icon: "video" },
    { title: "r/cybersecurity – Reddit", desc: "Community for cybersecurity professionals & learners", url: "https://www.reddit.com/r/cybersecurity/", icon: "forum" },
    { title: "Cybersecurity Cheat Sheets", desc: "Quick reference for security tools and techniques", url: "https://www.sans.org/blog/the-ultimate-list-of-sans-cheat-sheets/", icon: "cheatsheet" },
    { title: "TryHackMe", desc: "Learn cybersecurity through hands-on virtual labs", url: "https://tryhackme.com", icon: "exercise" },
    { title: "Hack The Box", desc: "Practice penetration testing on realistic machines", url: "https://www.hackthebox.com", icon: "project" },
  ],
  "artificial intelligence fundamentals": [
    { title: "Google AI Documentation", desc: "Comprehensive guides on AI/ML concepts and tools", url: "https://ai.google/education/", icon: "doc" },
    { title: "AI Full Course – Edureka", desc: "Complete AI tutorial covering theory and implementation", url: "https://www.youtube.com/watch?v=JMUxmLyrhSk", icon: "video" },
    { title: "r/artificial – Reddit", desc: "Community for AI enthusiasts and researchers", url: "https://www.reddit.com/r/artificial/", icon: "forum" },
    { title: "AI/ML Cheat Sheet", desc: "Quick reference for neural networks and AI algorithms", url: "https://stanford.edu/~shervine/teaching/cs-230/", icon: "cheatsheet" },
    { title: "Fast.ai Courses", desc: "Practical deep learning for coders – free and hands-on", url: "https://www.fast.ai", icon: "exercise" },
    { title: "Build AI Projects", desc: "Real-world AI project tutorials and implementations", url: "https://paperswithcode.com", icon: "project" },
  ],
  "machine learning basics": [
    { title: "Google ML Crash Course", desc: "Free machine learning course by Google engineers", url: "https://developers.google.com/machine-learning/crash-course", icon: "doc" },
    { title: "ML Course – StatQuest", desc: "Machine learning explained clearly with fun videos", url: "https://www.youtube.com/playlist?list=PLblh5JKOoLUICTaGLRoHQDuF_7q2GfuJF", icon: "video" },
    { title: "ML Community – Discord", desc: "Join the Machine Learning Discord community", url: "https://discord.gg/machine-learning", icon: "forum" },
    { title: "ML Algorithm Cheat Sheet", desc: "Visual guide to choosing the right ML algorithm", url: "https://scikit-learn.org/stable/machine_learning_map.html", icon: "cheatsheet" },
    { title: "Google Colab Notebooks", desc: "Run ML experiments in the browser for free", url: "https://colab.research.google.com", icon: "exercise" },
    { title: "Kaggle Competitions", desc: "Apply ML skills in real data science competitions", url: "https://www.kaggle.com/competitions", icon: "project" },
  ],
  "digital marketing mastery": [
    { title: "Google Digital Garage", desc: "Free digital marketing certification by Google", url: "https://learndigital.withgoogle.com/digitalgarage", icon: "doc" },
    { title: "Digital Marketing Course – Ahrefs", desc: "Complete SEO and marketing course on YouTube", url: "https://www.youtube.com/watch?v=dRxWoKlXBbo", icon: "video" },
    { title: "r/marketing – Reddit", desc: "Marketing community for professionals and learners", url: "https://www.reddit.com/r/marketing/", icon: "forum" },
    { title: "Marketing Cheat Sheet – HubSpot", desc: "Quick reference for marketing metrics and strategies", url: "https://www.hubspot.com/marketing-statistics", icon: "cheatsheet" },
    { title: "HubSpot Academy", desc: "Free courses on inbound marketing, SEO, and content", url: "https://academy.hubspot.com", icon: "exercise" },
    { title: "Marketing Case Studies", desc: "Real-world marketing campaign breakdowns", url: "https://neilpatel.com/blog/", icon: "project" },
  ],
  "entrepreneurship & startups": [
    { title: "Y Combinator Startup Library", desc: "Essential startup knowledge curated by YC", url: "https://www.ycombinator.com/library", icon: "doc" },
    { title: "How to Start a Startup – YC", desc: "Stanford/YC lecture series on building startups", url: "https://www.youtube.com/playlist?list=PL5q_lef6zVkaTY_cT1k7qFNF2TidHCe-1", icon: "video" },
    { title: "r/startups – Reddit", desc: "Community for startup founders sharing experiences", url: "https://www.reddit.com/r/startups/", icon: "forum" },
    { title: "Lean Canvas Template", desc: "One-page business model template for startups", url: "https://leanstack.com/lean-canvas", icon: "cheatsheet" },
    { title: "Startup School – YC", desc: "Free online program for aspiring founders", url: "https://www.startupschool.org", icon: "exercise" },
    { title: "Indie Hackers", desc: "Community of founders building profitable businesses", url: "https://www.indiehackers.com", icon: "project" },
  ],
  "business and marketing": [
    { title: "Harvard Business Review", desc: "Leading source for business strategy and management", url: "https://hbr.org", icon: "doc" },
    { title: "Business Strategy – MIT", desc: "Free business and management lectures from MIT", url: "https://ocw.mit.edu/courses/15-390-new-enterprises-spring-2013/", icon: "video" },
    { title: "r/business – Reddit", desc: "Community for business professionals and entrepreneurs", url: "https://www.reddit.com/r/business/", icon: "forum" },
    { title: "Business Model Canvas", desc: "Strategic management template for business models", url: "https://www.strategyzer.com/library/the-business-model-canvas", icon: "cheatsheet" },
    { title: "Coursera Business Courses", desc: "Free business courses from top universities", url: "https://www.coursera.org/browse/business", icon: "exercise" },
    { title: "Case Study Collection", desc: "Real business case studies for learning strategy", url: "https://www.hbs.edu/faculty/Pages/browse.aspx", icon: "project" },
  ],
  "ui/ux design fundamentals": [
    { title: "Material Design Guidelines", desc: "Google's comprehensive design system documentation", url: "https://m3.material.io", icon: "doc" },
    { title: "UI/UX Design Course – freeCodeCamp", desc: "Complete UI/UX design tutorial for beginners", url: "https://www.youtube.com/watch?v=c9Wg6Cb_YlU", icon: "video" },
    { title: "Designer Hangout – Slack", desc: "Invite-only Slack community for UX designers", url: "https://designerhangout.co", icon: "forum" },
    { title: "UX Design Cheat Sheet", desc: "Quick reference for UX principles and heuristics", url: "https://lawsofux.com", icon: "cheatsheet" },
    { title: "Daily UI Challenge", desc: "100-day UI design challenge to build your portfolio", url: "https://www.dailyui.co", icon: "exercise" },
    { title: "Figma Community", desc: "Free design templates and resources for practice", url: "https://www.figma.com/community", icon: "project" },
  ],
  "communication & public speaking": [
    { title: "Toastmasters Resources", desc: "World's leading organization for public speaking skills", url: "https://www.toastmasters.org/resources", icon: "doc" },
    { title: "TED Talks – Public Speaking", desc: "World-class speakers sharing communication insights", url: "https://www.ted.com/playlists/574/how_to_make_a_great_presentation", icon: "video" },
    { title: "r/publicspeaking – Reddit", desc: "Community for improving public speaking skills", url: "https://www.reddit.com/r/publicspeaking/", icon: "forum" },
    { title: "Public Speaking Tips", desc: "Quick reference for speech structure and delivery", url: "https://www.presentationzen.com", icon: "cheatsheet" },
    { title: "Rhetoric Practice Exercises", desc: "Exercises to improve your communication skills daily", url: "https://www.coursera.org/learn/public-speaking", icon: "exercise" },
    { title: "Speech Analysis Videos", desc: "Analyze famous speeches to learn techniques", url: "https://www.youtube.com/results?search_query=famous+speech+analysis", icon: "project" },
  ],
  "personal development": [
    { title: "Mind Tools", desc: "Comprehensive library of personal development resources", url: "https://www.mindtools.com", icon: "doc" },
    { title: "Productivity & Growth – Thomas Frank", desc: "Practical self-improvement and study tips", url: "https://www.youtube.com/c/Thomasfrank", icon: "video" },
    { title: "r/selfimprovement – Reddit", desc: "Community focused on personal growth and habits", url: "https://www.reddit.com/r/selfimprovement/", icon: "forum" },
    { title: "Habit Tracker Template", desc: "Quick reference for building productive habits", url: "https://jamesclear.com/habit-tracker", icon: "cheatsheet" },
    { title: "Coursera – Personal Development", desc: "Free courses on leadership, productivity, and growth", url: "https://www.coursera.org/browse/personal-development", icon: "exercise" },
    { title: "Atomic Habits Summary", desc: "Key takeaways and implementation guide", url: "https://jamesclear.com/atomic-habits-summary", icon: "project" },
  ],
};

export function getResourcesForCourse(courseTitle: string): CourseResource[] {
  const key = courseTitle.toLowerCase();
  // Try exact match first, then partial match
  if (resourceMap[key]) return resourceMap[key];
  for (const [mapKey, resources] of Object.entries(resourceMap)) {
    if (key.includes(mapKey) || mapKey.includes(key)) return resources;
  }
  // Fallback generic resources
  return [
    { title: "freeCodeCamp", desc: "Free coding tutorials and certifications", url: "https://www.freecodecamp.org", icon: "doc" },
    { title: "YouTube – CS Dojo", desc: "Programming and CS tutorials for beginners", url: "https://www.youtube.com/c/CSDojo", icon: "video" },
    { title: "Stack Overflow", desc: "Q&A community for programmers worldwide", url: "https://stackoverflow.com", icon: "forum" },
    { title: "DevHints.io", desc: "Developer cheat sheets for popular technologies", url: "https://devhints.io", icon: "cheatsheet" },
    { title: "Exercism", desc: "Free coding exercises in 60+ programming languages", url: "https://exercism.org", icon: "exercise" },
    { title: "GitHub Trending", desc: "Explore trending open-source projects to learn from", url: "https://github.com/trending", icon: "project" },
  ];
}
