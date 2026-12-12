/*
  ALL SITE CONTENT LIVES IN THIS FILE.
  Replace the placeholder values below with real content; no layout code needs to change.

  Media paths are relative to index.html.
  card.type: "video" (mp4, plays muted and looped) or "image" (jpg / png / webp / svg).
  card.poster: optional still image shown while a video loads.
  gallery: the large images (or videos) stacked on the project page, in order.
  Project "slug" becomes the link: index.html#<slug>
*/
window.SITE_CONTENT = {
  person: {
    name: "Your Name",
    title: "Your Job Title",
  },

  // The first card in the carousel: a light card about you. Clicking it opens the About / CV panel.
  intro: {
    label: "About me",
    tagline: "One short sentence about what you do and the kind of work you love.",
    availability: "Available for new projects",
    button: "Read my CV",
    photo: ""
  },

  about: {
    heading: "A short headline about you",
    paragraphs: [
      "Placeholder paragraph one. Introduce yourself in two or three sentences: who you are, what you make, and the kind of work you love doing most.",
      "Placeholder paragraph two. Describe your background and experience: where you have worked, which teams or clients you have collaborated with, and what you bring to a project.",
      "Placeholder paragraph three. Say where you are based, how you like to work, and what you are open to next, such as freelance projects, full-time roles or collaborations."
    ],
    // Light CV: shown in the About panel. Leave a list empty ([]) to hide that section.
    experience: [
      { role: "Job Title", company: "Studio or Company", years: "2023 — Now" },
      { role: "Job Title", company: "Studio or Company", years: "2020 — 2023" },
      { role: "Job Title", company: "Studio or Company", years: "2018 — 2020" }
    ],
    education: [
      { title: "Degree or Course", place: "University or School", years: "2014 — 2018" }
    ],
    cvFile: "",
    capabilities: [
      "Capability One",
      "Capability Two",
      "Capability Three",
      "Capability Four",
      "Capability Five",
      "Capability Six",
      "Capability Seven",
      "Capability Eight"
    ],
    awards: [
      { name: "Award Name — Category", count: 3 },
      { name: "Award Name — Category", count: 2 },
      { name: "Publication Feature", count: 1 },
      { name: "Honorable Mention", count: 4 }
    ],
    cta: {
      text: "Have a project in mind? Let's talk.",
      buttonLabel: "Schedule a call",
      url: "https://example.com/schedule"
    },
    links: [
      { label: "LinkedIn", url: "https://www.linkedin.com/" },
      { label: "Other Profile", url: "https://example.com/" }
    ],
    email: "hello@example.com"
  },

  // SAMPLE MEDIA: free stock footage from Mixkit (mixkit.co, Mixkit free licence), used only to
  // preview the layout. Project names below are samples too. Replace all of it with your own work.
  projects: [
    {
      slug: "northern-lake",
      name: "Northern Lake",
      type: "Tourism Website",
      role: "Design & Development",
      client: "Client Name",
      clientUrl: "https://example.com/",
      viewUrl: "https://example.com/",
      showViewButton: true,
      description: [
        "Two or three sentences about the project: the brief, what you did and the result.",
        "A second short paragraph for the process, tools or a detail worth mentioning."
      ],
      card: { type: "video", src: "assets/projects/northern-lake/card.mp4", poster: "assets/projects/northern-lake/poster.jpg" },
      gallery: [
        { type: "image", src: "assets/projects/northern-lake/detail-1.jpg", alt: "Northern Lake — still 1" },
        { type: "video", src: "assets/projects/northern-lake/card.mp4", alt: "Northern Lake — motion" },
        { type: "text", title: "Process", text: "A short text block between images. Use it for the idea, a challenge, or how the work came together." },
        { type: "image", src: "assets/projects/northern-lake/detail-2.jpg", alt: "Northern Lake — still 2" },
        { type: "image", src: "assets/projects/northern-lake/detail-3.jpg", alt: "Northern Lake — still 3" }
      ]
    },
    {
      slug: "night-shift",
      name: "شب‌های شهر",
      type: "Brand Film",
      role: "Motion Design",
      client: "Client Name",
      clientUrl: "https://example.com/",
      viewUrl: "https://example.com/",
      showViewButton: true,
      description: [
        "Two or three sentences about the project: the brief, what you did and the result.",
        "A second short paragraph for the process, tools or a detail worth mentioning."
      ],
      card: { type: "video", src: "assets/projects/night-shift/card.mp4", poster: "assets/projects/night-shift/poster.jpg" },
      gallery: [
        { type: "image", src: "assets/projects/night-shift/detail-1.jpg", alt: "Night Shift — still 1" },
        { type: "video", src: "assets/projects/night-shift/card.mp4", alt: "Night Shift — motion" },
        { type: "text", title: "Process", text: "A short text block between images. Use it for the idea, a challenge, or how the work came together." },
        { type: "image", src: "assets/projects/night-shift/detail-2.jpg", alt: "Night Shift — still 2" },
        { type: "image", src: "assets/projects/night-shift/detail-3.jpg", alt: "Night Shift — still 3" }
      ]
    },
    {
      slug: "ink-studio",
      name: "Ink Studio",
      type: "Visual Identity",
      role: "Art Direction",
      client: "Client Name",
      clientUrl: "https://example.com/",
      viewUrl: "https://example.com/",
      showViewButton: true,
      description: [
        "Two or three sentences about the project: the brief, what you did and the result.",
        "A second short paragraph for the process, tools or a detail worth mentioning."
      ],
      card: { type: "video", src: "assets/projects/ink-studio/card.mp4", poster: "assets/projects/ink-studio/poster.jpg" },
      gallery: [
        { type: "image", src: "assets/projects/ink-studio/detail-1.jpg", alt: "Ink Studio — still 1" },
        { type: "video", src: "assets/projects/ink-studio/card.mp4", alt: "Ink Studio — motion" },
        { type: "text", title: "Process", text: "A short text block between images. Use it for the idea, a challenge, or how the work came together." },
        { type: "image", src: "assets/projects/ink-studio/detail-2.jpg", alt: "Ink Studio — still 2" },
        { type: "image", src: "assets/projects/ink-studio/detail-3.jpg", alt: "Ink Studio — still 3" }
      ]
    },
    {
      slug: "snowline",
      name: "Snowline",
      type: "E-commerce",
      role: "Frontend Development",
      client: "Client Name",
      clientUrl: "https://example.com/",
      viewUrl: "https://example.com/",
      showViewButton: true,
      description: [
        "Two or three sentences about the project: the brief, what you did and the result.",
        "A second short paragraph for the process, tools or a detail worth mentioning."
      ],
      card: { type: "video", src: "assets/projects/snowline/card.mp4", poster: "assets/projects/snowline/poster.jpg" },
      gallery: [
        { type: "image", src: "assets/projects/snowline/detail-1.jpg", alt: "Snowline — still 1" },
        { type: "video", src: "assets/projects/snowline/card.mp4", alt: "Snowline — motion" },
        { type: "text", title: "Process", text: "A short text block between images. Use it for the idea, a challenge, or how the work came together." },
        { type: "image", src: "assets/projects/snowline/detail-2.jpg", alt: "Snowline — still 2" },
        { type: "image", src: "assets/projects/snowline/detail-3.jpg", alt: "Snowline — still 3" }
      ]
    },
    {
      slug: "cube-tunnel",
      name: "Cube Tunnel",
      type: "3D Motion",
      role: "Creative Development",
      client: "Client Name",
      clientUrl: "https://example.com/",
      viewUrl: "https://example.com/",
      showViewButton: true,
      description: [
        "Two or three sentences about the project: the brief, what you did and the result.",
        "A second short paragraph for the process, tools or a detail worth mentioning."
      ],
      card: { type: "video", src: "assets/projects/cube-tunnel/card.mp4", poster: "assets/projects/cube-tunnel/poster.jpg" },
      gallery: [
        { type: "image", src: "assets/projects/cube-tunnel/detail-1.jpg", alt: "Cube Tunnel — still 1" },
        { type: "video", src: "assets/projects/cube-tunnel/card.mp4", alt: "Cube Tunnel — motion" },
        { type: "text", title: "Process", text: "A short text block between images. Use it for the idea, a challenge, or how the work came together." },
        { type: "image", src: "assets/projects/cube-tunnel/detail-2.jpg", alt: "Cube Tunnel — still 2" },
        { type: "image", src: "assets/projects/cube-tunnel/detail-3.jpg", alt: "Cube Tunnel — still 3" }
      ]
    },
    {
      slug: "afterglow",
      name: "Afterglow",
      type: "Campaign Site",
      role: "UI & Interaction Design",
      client: "Client Name",
      clientUrl: "https://example.com/",
      viewUrl: "https://example.com/",
      showViewButton: true,
      description: [
        "Two or three sentences about the project: the brief, what you did and the result.",
        "A second short paragraph for the process, tools or a detail worth mentioning."
      ],
      card: { type: "video", src: "assets/projects/afterglow/card.mp4", poster: "assets/projects/afterglow/poster.jpg" },
      gallery: [
        { type: "image", src: "assets/projects/afterglow/detail-1.jpg", alt: "Afterglow — still 1" },
        { type: "video", src: "assets/projects/afterglow/card.mp4", alt: "Afterglow — motion" },
        { type: "text", title: "Process", text: "A short text block between images. Use it for the idea, a challenge, or how the work came together." },
        { type: "image", src: "assets/projects/afterglow/detail-2.jpg", alt: "Afterglow — still 2" },
        { type: "image", src: "assets/projects/afterglow/detail-3.jpg", alt: "Afterglow — still 3" }
      ]
    }
  ]
};
