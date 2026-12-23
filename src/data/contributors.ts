export interface Contributor {
  name: string;
  role: "Frontend Developer" | "Backend Developer";
  portfolio: string;
  github: string;
  linkedin: string;
  /** GitHub username used for the always-current avatar URL. */
  githubUser: string;
  /** Static avatar fallback if the GitHub username redirect fails. */
  avatarFallback: string;
}

export interface ContributorGroup {
  label: string;
  members: Contributor[];
}

/** Swap in real names + URLs when ready — the page renders from this file. */
export const contributorGroups: ContributorGroup[] = [
  {
    label: "Frontend",
    members: [
      {
        name: "Midhun Sujith Nair",
        role: "Frontend Developer",
        portfolio: "https://midhun.me",
        github: "https://github.com/midhun122",
        linkedin: "https://www.linkedin.com/in/midhunsujithnair/",
        githubUser: "midhun122",
        avatarFallback: "https://avatars.githubusercontent.com/u/127820477?v=4",
      },
      {
        name: "Akshay A Kaimal",
        role: "Frontend Developer",
        portfolio: "",
        github: "https://github.com/akshaykaimal17-ui",
        linkedin: "https://www.linkedin.com/in/akshay-a-kaimal-24b9b5358",
        githubUser: "akshaykaimal17-ui",
        avatarFallback: "https://avatars.githubusercontent.com/u/230878284?v=4",
      },
    ],
  },
  {
    label: "Backend",
    members: [
      {
        name: "Adithya S Pai",
        role: "Backend Developer",
        portfolio: "",
        github: "https://github.com/frizzycodes",
        linkedin: "https://www.linkedin.com/in/adithyaspai",
        githubUser: "frizzycodes",
        avatarFallback: "https://avatars.githubusercontent.com/u/234880574?v=4",
      },
      {
        name: "Jaisal Francis",
        role: "Backend Developer",
        portfolio: "",
        github: "https://github.com/jaisalfrancis77-collab",
        linkedin: "https://www.linkedin.com/in/jaisal-francis-33b1a4281",
        githubUser: "jaisalfrancis77-collab",
        avatarFallback: "https://avatars.githubusercontent.com/u/263713647?v=4",
      },
    ],
  },
];
