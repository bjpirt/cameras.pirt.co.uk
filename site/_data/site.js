export default {
  title: "cameras.pirt.co.uk",
  url: process.env.SITE_URL || "https://cameras.pirt.co.uk",
  language: "en-GB",
  author: "Ben Pirt",
  description: "How film cameras work, how to repair them, and projects for making your own.",
  // Top-level sections, in order, for the navigation and the home page. `lists` names the
  // collection shown on the home page and `limit` is the most entries it shows there.
  sections: [
    { title: "Articles", url: "/articles/", lists: "article", limit: 3 },
    { title: "Projects", url: "/projects/", lists: "project", limit: 3 },
  ],
};
