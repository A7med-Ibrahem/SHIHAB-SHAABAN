/**
 * Public page content for the Services, Programs, Transformations,
 * Testimonials, and Pricing pages.
 *
 * Every user-facing string lives here so no page hardcodes copy. The Arabic
 * bundle is typed against this object, so a missing key fails typechecking.
 */
export const enPages = {
  shared: {
    media: {
      badge: 'Image reserved',
    },
    beforeAfter: {
      sliderLabel: 'Before and after comparison',
      before: 'Before',
      after: 'After',
      dividerLabel: 'Before and after divider',
      valueText: 'Divider at {{value}} percent',
      dragHint: 'Drag the divider, or focus it and use the arrow keys.',
      placeholderBeforeAlt: 'Reserved before photo slot',
      placeholderAfterAlt: 'Reserved after photo slot',
      placeholderNote: 'Official client photo will appear here once approved.',
    },
    gallery: {
      scrollHint: 'Swipe or drag sideways to browse, or use the arrow buttons.',
      previous: 'Previous transformations',
      next: 'Next transformations',
      label: 'Client transformation gallery',
    },
  },
  services: {
    meta: {
      title: 'Coaching Services | SHIHAB SHAABAN',
      description:
        'Explore personal training, online coaching, nutrition guidance, and transformation programs with Shihab Shaaban for men and women.',
    },
    hero: {
      eyebrow: 'Coaching services',
      titleFirst: 'Training built',
      titleSecond: 'around your life.',
      description:
        'One-to-one coaching with Shihab Shaaban for men and women, online or in person. Every service starts with your goal, your schedule, and your current level.',
      availability: 'Online and in-person coaching',
      secondaryCta: 'Explore the services',
    },
    media: {
      hero: {
        label: 'Services introduction',
        alt: 'Reserved photo of Shihab Shaaban coaching a client',
        note: 'A real coaching photograph will replace this reserved slot.',
      },
      personalTraining: {
        label: 'Personal training',
        alt: 'Reserved photo of a one-to-one personal training session',
        note: 'A real personal training photograph will be added here.',
      },
      onlineCoaching: {
        label: 'Online coaching',
        alt: 'Reserved photo of a coach reviewing a client plan remotely',
        note: 'A real online coaching photograph will be added here.',
      },
      nutritionGuidance: {
        label: 'Nutrition guidance',
        alt: 'Reserved photo of a nutrition guidance session',
        note: 'A real nutrition guidance photograph will be added here.',
      },
      transformationPrograms: {
        label: 'Transformation programs',
        alt: 'Reserved photo of a structured transformation program session',
        note: 'A real transformation program photograph will be added here.',
      },
    },
    offerings: {
      eyebrow: 'What I offer',
      title: 'Four ways to train with intent.',
      description:
        'Each service is a focused coaching track. We choose the one that matches your goal, then build it around your week.',
      items: {
        personalTraining: {
          title: 'Personal training',
          description:
            'Direct, hands-on coaching that puts technique and consistency first, whether you train at a gym or at home.',
          points: {
            plan: 'A plan written for your current level',
            form: 'Technique feedback as you train',
            progress: 'Regular progress reviews',
          },
        },
        onlineCoaching: {
          title: 'Online coaching',
          description:
            'The same coaching structure delivered remotely, for clients who train on their own schedule or outside the city.',
          points: {
            plan: 'A plan you can follow anywhere',
            guidance: 'Written guidance and check-ins',
            review: 'Program reviews as you progress',
          },
        },
        nutritionGuidance: {
          title: 'Nutrition guidance',
          description:
            'Practical eating guidance that supports your training without extreme rules or short-term fixes.',
          points: {
            habits: 'Habit-focused guidance',
            structure: 'A structure that fits your routine',
            guidance: 'Guidance adjusted with your progress',
          },
        },
        transformationPrograms: {
          title: 'Transformation programs',
          description:
            'A longer, structured coaching track for a clear goal, built in phases and reviewed as your body responds.',
          points: {
            structure: 'A structured plan across phases',
            phases: 'Clear phases and checkpoints',
            review: 'Reviews before each next step',
          },
        },
      },
    },
    process: {
      eyebrow: 'How it works',
      title: 'A clear process, from first message to steady progress.',
      description:
        'No guesswork and no pressure. We start with a conversation and build from what is actually sustainable.',
      note: 'The exact structure and timing are agreed with you personally before coaching begins.',
      steps: {
        conversation: {
          title: 'Start the conversation',
          description:
            'You share your goal, your training history, and what your week looks like.',
        },
        plan: {
          title: 'Receive your plan',
          description:
            'I build a training and habit plan around your level, equipment, and schedule.',
        },
        follow: {
          title: 'Train with follow-up',
          description: 'You follow the plan with direct guidance and check-ins along the way.',
        },
        adjust: {
          title: 'Adjust as you progress',
          description:
            'We review what is working and adjust the plan instead of forcing a fixed template.',
        },
      },
    },
    formats: {
      eyebrow: 'Coaching formats',
      title: 'Online or in person. Same standard.',
      description:
        'Both formats follow the same coaching principles. Choose the one that fits your location and schedule.',
      online: {
        title: 'Online coaching',
        description:
          'For clients who train remotely and want structured plans with regular contact.',
        points: {
          plan: 'Training plan for your equipment',
          guidance: 'Guidance through WhatsApp',
          review: 'Scheduled program reviews',
        },
      },
      offline: {
        title: 'Offline / in person',
        description:
          'For clients who prefer direct coaching, hands-on technique work, and a fixed training setting.',
        points: {
          direct: 'Direct coaching in person',
          form: 'Hands-on technique correction',
          plan: 'Plan coordinated with your sessions',
        },
      },
    },
    audience: {
      eyebrow: 'Who is this for?',
      title: 'Built for real people with real schedules.',
      description:
        'Coaching is for men and women who want structure and accountability, whether they are starting out or returning after a break.',
      note: 'If you are managing an injury or a medical condition, speak with your doctor before starting a training program. Coaching does not replace medical care.',
      points: {
        goals: {
          title: 'You have a clear goal',
          description:
            'You want to build strength, improve body composition, or simply train consistently.',
        },
        experience: {
          title: 'You are new or returning',
          description: 'You want the basics done properly, or a safe way back into training.',
        },
        routines: {
          title: 'Your week is full',
          description:
            'You need a plan that fits around work, study, and family without falling apart.',
        },
        commitment: {
          title: 'You want accountability',
          description: 'You want a coach who reviews progress and adjusts the plan with you.',
        },
      },
    },
    cta: {
      eyebrow: 'Next step',
      title: 'Tell me where you want to start.',
      description:
        'Send a WhatsApp message with your goal and whether you prefer online or in-person coaching. We will take it from there.',
      note: 'Messaging opens WhatsApp with a prepared message. You can edit it before sending.',
      secondary: 'See coaching programs',
    },
    whatsapp: {
      heroLabel: 'Start on WhatsApp',
      heroMessage: 'Hello Shihab, I would like to ask about your coaching services.',
      personalTrainingLabel: 'Ask about personal training',
      personalTrainingMessage: 'Hello Shihab, I am interested in personal training.',
      onlineLabel: 'Ask about online coaching',
      onlineMessage: 'Hello Shihab, I am interested in online coaching.',
      nutritionLabel: 'Ask about nutrition guidance',
      nutritionMessage: 'Hello Shihab, I am interested in nutrition guidance.',
      transformationLabel: 'Ask about transformation programs',
      transformationMessage: 'Hello Shihab, I am interested in a transformation program.',
      onlineFormatLabel: 'Choose online coaching',
      onlineFormatMessage: 'Hello Shihab, I would like to train online.',
      offlineFormatLabel: 'Choose in-person coaching',
      offlineFormatMessage: 'Hello Shihab, I would like to train in person.',
      finalLabel: 'Message me on WhatsApp',
      finalMessage: 'Hello Shihab, I would like to start coaching and discuss the next step.',
    },
  },
  programs: {
    meta: {
      title: 'Coaching Programs | SHIHAB SHAABAN',
      description:
        'Compare personal training, online coaching, fitness transformation, and nutrition guidance programs with Shihab Shaaban.',
    },
    hero: {
      eyebrow: 'Coaching programs',
      titleFirst: 'A program for',
      titleSecond: 'the goal you actually have.',
      description:
        'Four coaching tracks, one standard of attention. Each program is shaped around your starting point, your equipment, and the time you can realistically give.',
      availability: 'Personal training · Online · Transformation · Nutrition',
      note: 'Program details describe the coaching focus. Duration and price are agreed with you directly.',
      secondaryCta: 'Browse the programs',
    },
    media: {
      hero: {
        label: 'Programs introduction',
        alt: 'Reserved photo of Shihab Shaaban preparing a training program',
        note: 'A real coaching photograph will replace this reserved slot.',
      },
      personalTraining: {
        label: 'Personal training program',
        alt: 'Reserved photo of a personal training program session',
        note: 'A real program photograph will be added here.',
      },
      onlineCoaching: {
        label: 'Online coaching program',
        alt: 'Reserved photo of remote coaching planning',
        note: 'A real program photograph will be added here.',
      },
      fitnessTransformation: {
        label: 'Fitness transformation program',
        alt: 'Reserved photo of a structured transformation program',
        note: 'A real program photograph will be added here.',
      },
      nutritionGuidance: {
        label: 'Nutrition guidance program',
        alt: 'Reserved photo of a nutrition guidance session',
        note: 'A real program photograph will be added here.',
      },
    },
    categories: {
      eyebrow: 'Program categories',
      title: 'Choose the track that fits your goal.',
      description:
        'Every category uses the same coaching process. What changes is the focus and the setting.',
      note: 'No fixed durations or prices are listed here. Those are confirmed with you on WhatsApp.',
      detailsCta: 'View program details',
      items: {
        personalTraining: {
          title: 'Personal training',
          summary:
            'Direct coaching with hands-on technique work and a plan for your level.',
        },
        onlineCoaching: {
          title: 'Online coaching',
          summary: 'Remote coaching with a written plan and structured check-ins.',
        },
        fitnessTransformation: {
          title: 'Fitness transformation',
          summary: 'A phased program for a defined body-composition goal.',
        },
        nutritionGuidance: {
          title: 'Nutrition guidance',
          summary: 'Practical eating guidance built around your routine and training.',
        },
      },
    },
    details: {
      eyebrow: 'Program details',
      title: 'What each program focuses on.',
      description:
        'The categories below share one process. The focus areas show where each program spends its attention.',
      audienceLabel: 'Who it suits',
      items: {
        personalTraining: {
          description:
            'One-to-one coaching for clients who want direct feedback and a plan that moves with them.',
          focus: {
            plan: 'Individual training plan',
            form: 'Technique correction',
            progress: 'Progress tracking',
            consistency: 'Consistency support',
          },
          audience:
            'Clients who want direct coaching and hands-on guidance, in a gym or at home.',
        },
        onlineCoaching: {
          description:
            'Remote coaching for clients who train independently but want structure and accountability.',
          focus: {
            plan: 'Written training plan',
            remote: 'Guidance for your equipment',
            review: 'Scheduled reviews',
            communication: 'WhatsApp communication',
          },
          audience:
            'Clients who train on their own schedule or live outside the city.',
        },
        fitnessTransformation: {
          description:
            'A longer coaching track for a defined goal, organized in phases and reviewed as your body responds.',
          focus: {
            baseline: 'Starting baseline review',
            structure: 'Phased training structure',
            habits: 'Habit and routine work',
            review: 'Regular progress reviews',
          },
          audience:
            'Clients ready for a structured, longer commitment toward a specific goal.',
        },
        nutritionGuidance: {
          description:
            'Guidance that connects what you eat with how you train, without extreme rules.',
          focus: {
            habits: 'Eating habit review',
            structure: 'Practical meal structure',
            training: 'Nutrition around training',
            guidance: 'Ongoing guidance',
          },
          audience:
            'Clients who want practical eating guidance alongside their training.',
        },
      },
    },
    process: {
      eyebrow: 'How coaching works',
      title: 'The same process, whichever program you choose.',
      description:
        'We start with a conversation, set direction, build the plan, and review it as you go.',
      steps: {
        conversation: {
          title: 'First conversation',
          description: 'We discuss your goal, training history, and weekly availability.',
        },
        direction: {
          title: 'Set the direction',
          description: 'We agree on the coaching focus and the format that suits you.',
        },
        build: {
          title: 'Build the plan',
          description:
            'I write the training and habit plan around your level and equipment.',
        },
        review: {
          title: 'Review and adjust',
          description:
            'We check progress and update the plan instead of repeating a template.',
        },
      },
    },
    benefits: {
      eyebrow: 'Program benefits',
      title: 'What structured coaching gives you.',
      description:
        'The aim is progress you can maintain, not a short burst that fades.',
      items: {
        clarity: {
          title: 'A clear direction',
          description: 'One plan, one focus, and no conflicting advice.',
        },
        structure: {
          title: 'Structure that fits your week',
          description:
            'Sessions and habits built around the time you actually have.',
        },
        accountability: {
          title: 'Real accountability',
          description: 'Regular contact and reviews keep the plan moving.',
        },
        adaptation: {
          title: 'Plans that adapt',
          description:
            'Training changes as your strength, schedule, and confidence change.',
        },
        longTerm: {
          title: 'Long-term habits',
          description:
            'The goal is a routine you can keep after the program ends.',
        },
      },
    },
    cta: {
      eyebrow: 'Next step',
      title: 'Not sure which program fits?',
      description:
        'Send a WhatsApp message describing your goal. I will tell you which coaching track makes sense and what the next step looks like.',
      note: 'Messaging opens WhatsApp with a prepared message. You can edit it before sending.',
      secondary: 'See packages',
    },
    whatsapp: {
      heroLabel: 'Ask about programs',
      heroMessage: 'Hello Shihab, I would like to ask about your coaching programs.',
      programLabel: 'Ask about this program',
      programMessage: 'Hello Shihab, I would like to ask about one of your coaching programs.',
      finalLabel: 'Message me on WhatsApp',
      finalMessage:
        'Hello Shihab, I would like help choosing the right coaching program.',
    },
  },
  transformations: {
    meta: {
      title: 'Client Transformations | SHIHAB SHAABAN',
      description:
        'Approved before and after client transformations with Shihab Shaaban, published only with client consent.',
    },
    hero: {
      eyebrow: 'Client transformations',
      titleFirst: 'Real progress,',
      titleSecond: 'shared with permission.',
      description:
        "This is where approved client transformations will be published, with a before and after comparison and the client's consent in place.",
      availability: 'Published only with client consent',
      note: 'No transformation is shown until the client approves publication.',
      secondaryCta: 'Read client feedback',
    },
    gallery: {
      eyebrow: 'Transformation gallery',
      title: 'Before and after, side by side.',
      description:
        'Each card holds one client story with an interactive comparison. Browse sideways to see more records.',
      emptyNote:
        'The gallery is ready for approved records. Nothing is displayed until real before and after photographs are supplied.',
    },
    empty: {
      title: 'No published transformations yet',
      description:
        'Approved client transformations will appear here once photographs and consent are in place. Until then, the gallery stays empty rather than showing placeholder results.',
    },
    standards: {
      eyebrow: 'Publication standards',
      title: 'Consent comes before presentation.',
      description:
        'A transformation is published only after the client agrees and the coach reviews the record.',
      items: {
        consent: {
          title: 'Written client consent',
          description:
            'The client approves publication of the photographs and the description.',
        },
        approval: {
          title: 'Coach review',
          description:
            'Every record is checked for accuracy before it appears on the site.',
        },
        privacy: {
          title: 'Privacy respected',
          description:
            'Clients may choose an anonymous label, and consent can be withdrawn.',
        },
      },
    },
    cta: {
      eyebrow: 'Your own starting point',
      title: 'Your progress starts with a conversation.',
      description:
        'You do not need a transformation photo to begin. Message me with your goal and we will build the first step.',
      note: 'Messaging opens WhatsApp with a prepared message. You can edit it before sending.',
      secondary: 'Read client feedback',
    },
    whatsapp: {
      heroLabel: 'Start your own plan',
      heroMessage: 'Hello Shihab, I would like to start working on my goal.',
      emptyLabel: 'Ask about coaching',
      emptyMessage: 'Hello Shihab, I would like to know more about coaching.',
      finalLabel: 'Message me on WhatsApp',
      finalMessage: 'Hello Shihab, I am ready to start working toward my goal.',
    },
  },
  testimonials: {
    meta: {
      title: 'Client Testimonials | SHIHAB SHAABAN',
      description:
        'Approved client feedback for Shihab Shaaban coaching, published only with real client consent.',
    },
    hero: {
      eyebrow: 'Client feedback',
      titleFirst: 'Words from clients,',
      titleSecond: 'published with consent.',
      description:
        "Approved feedback from clients will appear here. Each testimonial is published only with the client's permission.",
      availability: 'Approved testimonials only',
      note: 'No review, name, or rating is displayed without a real client record.',
      secondaryCta: 'View transformations',
    },
    standards: {
      eyebrow: 'Testimonial standards',
      title: 'Only real words from real clients.',
      description:
        'Feedback is collected directly from clients and published only after they approve it.',
      items: {
        consent: {
          title: 'Client consent',
          description:
            'The client approves the quote, the name or anonymous label, and the optional photo.',
        },
        verified: {
          title: 'Verified source',
          description:
            'Each testimonial comes from a real coaching client, never from a template.',
        },
        words: {
          title: 'Unedited meaning',
          description:
            'Quotes are shared as the client intended, without invented claims or ratings.',
        },
      },
    },
    list: {
      eyebrow: 'Client testimonials',
      title: 'Feedback from the coaching journey.',
      description:
        'Approved testimonials will be listed here as they are supplied.',
      note: 'Ratings appear only when a client supplies one.',
    },
    empty: {
      title: 'No published testimonials yet',
      description:
        'Approved client feedback will appear here once it is collected. The page stays empty rather than showing invented reviews.',
    },
    card: {
      ratingLabel: 'Rated {{value}} out of 5',
      photoAlt: 'Portrait of {{name}}',
    },
    cta: {
      eyebrow: 'Next step',
      title: 'Ready to write your own chapter?',
      description:
        'Send a WhatsApp message with your goal. Feedback comes later; the first step is a conversation.',
      note: 'Messaging opens WhatsApp with a prepared message. You can edit it before sending.',
      secondary: 'Explore coaching services',
    },
    whatsapp: {
      heroLabel: 'Ask about coaching',
      heroMessage: 'Hello Shihab, I would like to ask about coaching.',
      emptyLabel: 'Share your experience',
      emptyMessage:
        'Hello Shihab, I would like to share feedback about my coaching experience.',
      finalLabel: 'Message me on WhatsApp',
      finalMessage:
        'Hello Shihab, I would like to ask about coaching and share my goals.',
    },
  },
  pricing: {
    meta: {
      title: 'Coaching Packages & Pricing | SHIHAB SHAABAN',
      description:
        'Coaching packages with Shihab Shaaban, quoted in EGP and confirmed directly on WhatsApp. No payment is taken on this website.',
    },
    hero: {
      eyebrow: 'Coaching packages',
      titleFirst: 'Clear coaching,',
      titleSecond: 'confirmed personally.',
      description:
        'Choose the coaching track that fits your goal. Package prices are confirmed directly with you on WhatsApp, with no payment taken on this website.',
      availability: 'Prices in EGP · Payment through WhatsApp',
      note: 'No price, discount, or duration is shown until the coach supplies it.',
      secondaryCta: 'Compare the packages',
      currencyLabel: 'Currency',
      currencyValue: 'Egyptian Pound (EGP)',
      currencyNote:
        'Every price on this page, when shown, is quoted in Egyptian Pounds. Payment is arranged directly through WhatsApp.',
    },
    packages: {
      eyebrow: 'Coaching packages',
      title: 'Four packages, one coaching standard.',
      description:
        'Each package lists what is included. Where a verified price is not yet available, the package shows a contact-for-pricing message instead of a number.',
      featuredLabel: 'Complete support',
      contactForPricing: 'Contact for pricing',
      priceNote: 'Final price and payment are confirmed on WhatsApp.',
      note: 'Package contents describe the coaching focus. Duration and price are agreed with you before anything begins.',
      items: {
        personalTraining: {
          name: 'Personal training',
          tagline:
            'Direct coaching with hands-on technique work and a plan for your level.',
          audience:
            'Clients who want in-person or one-to-one coaching with direct feedback.',
        },
        onlineCoaching: {
          name: 'Online coaching',
          tagline:
            'Structured remote coaching with a written plan and regular check-ins.',
          audience:
            'Clients who train independently or live outside the city.',
        },
        transformationProgram: {
          name: 'Transformation program',
          tagline: 'A phased coaching track for a defined body-composition goal.',
          audience:
            'Clients ready for a longer, structured commitment toward a specific goal.',
        },
        nutritionGuidance: {
          name: 'Nutrition guidance',
          tagline: 'Practical eating guidance built around your routine and training.',
          audience: 'Clients who want eating guidance alongside their training.',
        },
      },
    },
    features: {
      consultation: 'Initial consultation',
      individualPlan: 'Individual training plan',
      technique: 'Technique coaching',
      nutrition: 'Nutrition guidance',
      followUp: 'Follow-up and support',
      progressReview: 'Progress reviews',
      whatsapp: 'WhatsApp communication',
    },
    comparison: {
      eyebrow: 'Package comparison',
      title: 'See what each package includes.',
      description:
        'The table compares the coaching elements listed in each package.',
      caption: 'Comparison of coaching packages and included elements',
      featureColumn: 'Included coaching element',
      included: 'Included',
      notIncluded: 'Not included',
      note: 'Comparison reflects the package descriptions above. Final details are confirmed on WhatsApp.',
    },
    included: {
      eyebrow: "What's included",
      title: 'The essentials of every coaching relationship.',
      description:
        'Whatever package you choose, the coaching is built around these foundations.',
      items: {
        assessment: {
          title: 'Starting assessment',
          description:
            'We review your goal, training history, and current level before writing anything.',
        },
        plan: {
          title: 'Individual plan',
          description:
            'A training plan written for your equipment, schedule, and experience.',
        },
        technique: {
          title: 'Technique guidance',
          description:
            'Clear instruction on how to perform the work safely and effectively.',
        },
        nutrition: {
          title: 'Nutrition guidance',
          description:
            'Practical eating guidance that supports the plan without extreme rules.',
        },
        followUp: {
          title: 'Follow-up',
          description:
            'Regular contact so questions are answered while the plan is running.',
        },
        communication: {
          title: 'Direct communication',
          description:
            'Coaching conversations happen through WhatsApp, where you already message.',
        },
      },
    },
    options: {
      eyebrow: 'Online vs offline',
      title: 'Two formats, the same coaching standards.',
      description:
        'Both options include an individual plan and follow-up. Choose based on where and how you prefer to train.',
      online: {
        title: 'Online coaching',
        description:
          'For clients who train remotely and want structure with regular contact.',
        points: {
          plan: 'Plan for your available equipment',
          guidance: 'Written guidance through WhatsApp',
          review: 'Scheduled program reviews',
        },
      },
      offline: {
        title: 'Offline / in person',
        description:
          'For clients who prefer direct coaching and hands-on technique work.',
        points: {
          direct: 'Direct in-person sessions',
          form: 'Hands-on technique correction',
          plan: 'Plan coordinated with your sessions',
        },
      },
    },
    faq: {
      eyebrow: 'Frequently asked questions',
      title: 'Questions before you start.',
      description:
        'Direct answers about packages, payment, and getting started.',
      items: {
        start: {
          question: 'How do I start?',
          answer:
            'Send a WhatsApp message with your goal and preferred coaching format. We will discuss the next step from there.',
        },
        pricing: {
          question: 'Why are prices not listed?',
          answer:
            'Packages are quoted personally so you receive current, accurate information. Prices are confirmed on WhatsApp before you commit.',
        },
        payment: {
          question: 'How does payment work?',
          answer:
            'Payment is arranged directly with the coach through WhatsApp. No payment is collected on this website.',
        },
        format: {
          question: 'Can I choose online or in person?',
          answer:
            'Yes. Both formats are available, and we will confirm which one suits your location and schedule.',
        },
        beginner: {
          question: 'Is coaching suitable for beginners?',
          answer:
            'Yes. Training is adjusted to your starting level, with technique and consistency prioritised before intensity.',
        },
      },
    },
    cta: {
      eyebrow: 'Next step',
      title: 'Ask for the package that fits your goal.',
      description:
        'Send a WhatsApp message with the package you are considering. You will receive the current details and the next step.',
      note: 'Messaging opens WhatsApp with a prepared message. You can edit it before sending.',
      secondary: 'Review coaching programs',
    },
    whatsapp: {
      heroLabel: 'Ask about pricing',
      heroMessage: 'Hello Shihab, I would like to ask about package pricing.',
      packageLabel: 'Ask about this package',
      personalTrainingMessage:
        'Hello Shihab, I would like to ask about the personal training package.',
      onlinePackageMessage:
        'Hello Shihab, I would like to ask about the online coaching package.',
      transformationMessage:
        'Hello Shihab, I would like to ask about the transformation program package.',
      nutritionMessage:
        'Hello Shihab, I would like to ask about the nutrition guidance package.',
      onlineLabel: 'Choose online coaching',
      onlineMessage: 'Hello Shihab, I would like to ask about online coaching.',
      offlineLabel: 'Choose in-person coaching',
      offlineMessage: 'Hello Shihab, I would like to ask about in-person coaching.',
      finalLabel: 'Message me on WhatsApp',
      finalMessage:
        'Hello Shihab, I would like to discuss the right package for my goal.',
    },
  },
  login: {
    meta: {
      title: 'Login | SHIHAB SHAABAN',
      description: 'Sign in to access your SHIHAB SHAABAN account.'
    },
    eyebrow: 'Account access',
    title: 'Welcome back.',
    description: 'Sign in to access your coach or client space.',
    form: {
      emailLabel: 'Email address',
      emailPlaceholder: 'Enter your email',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Enter your password',
      showPassword: 'Show password',
      hidePassword: 'Hide password',
      submit: 'Sign in',
      submitting: 'Signing in...'
    },
    errors: {
      required: 'This field is required.',
      invalidEmail: 'Enter a valid email address.',
      invalidCredentials: 'Incorrect email or password.',
      rateLimited: 'Too many attempts. Please try again later.',
      network: 'Unable to connect. Please check your connection and try again.',
      generic: 'Something went wrong. Please try again.'
    },
    success: 'Signed in successfully.',
    noAccount: 'Accounts are created by the coach. If you need access, contact Shihab directly.',
    securityNote: 'Private access for authorized users only.'
  },
  changePassword: {
    meta: {
      title: 'Change Password | SHIHAB SHAABAN',
      description: 'Update your SHIHAB SHAABAN account password.'
    },
    eyebrow: 'Account security',
    title: 'Change your password',
    forcedTitle: 'Choose a new password',
    description: 'Use at least 8 characters. Other active sessions will be signed out.',
    forcedDescription: 'Your coach reset your password. Choose a new password to continue.',
    forcedNotice: 'You must set a new password before opening the rest of your account.',
    form: {
      currentPasswordLabel: 'Current password',
      currentPasswordPlaceholder: 'Enter your current password',
      newPasswordLabel: 'New password',
      newPasswordPlaceholder: 'At least 8 characters',
      confirmPasswordLabel: 'Confirm new password',
      confirmPasswordPlaceholder: 'Enter the new password again',
      showPassword: 'Show password',
      hidePassword: 'Hide password',
      submit: 'Change password',
      submitting: 'Saving password...',
      logout: 'Log out'
    },
    validation: {
      required: 'This field is required.',
      minLength: 'Use at least 8 characters.',
      maxLength: 'Use no more than 128 characters.',
      same: 'Choose a password different from your current one.',
      mismatch: 'The passwords do not match.'
    },
    errors: {
      invalidCurrent: 'Your current password is incorrect.',
      session: 'Your session ended. Please sign in again.',
      rateLimited: 'Too many attempts. Please try again later.',
      network: 'Unable to connect. Please check your connection and try again.',
      generic: 'Something went wrong. Please try again.'
    },
    success: 'Password changed successfully.',
    successMessage: 'You can now continue to your dashboard.',
    securityNote: 'Other active sessions are signed out. Keep your password private.',
    backToDashboard: 'Back to my dashboard'
  },
  contact: {
    meta: {
      title: 'Contact | SHIHAB SHAABAN',
      description: 'Contact Shihab Shaaban about personal training and fitness coaching.'
    },
    hero: {
      eyebrow: 'GET IN TOUCH',
      title: "LET'S START YOUR TRANSFORMATION.",
      description: 'Have a question about coaching, programs, or the right next step? Send a message and Shihab will get back to you.'
    },
    info: {
      title: 'Contact information',
      description: 'Use the channel that suits you best.',
      whatsapp: 'WhatsApp',
      email: 'Email',
      instagram: 'Instagram',
      facebook: 'Facebook',
      location: 'Location',
      whatsappCta: 'Message on WhatsApp'
    },
    form: {
      title: 'Send a message',
      description: 'Share your goal or question and include any details that will help.',
      fullName: 'Full name',
      fullNamePlaceholder: 'Your full name',
      email: 'Email address',
      emailPlaceholder: 'you@example.com',
      phone: 'Phone number',
      phonePlaceholder: 'Optional phone number',
      subject: 'Subject',
      subjectPlaceholder: 'How can Shihab help?',
      message: 'Message',
      messagePlaceholder: 'Tell Shihab about your goal, your current routine, or your question...',
      submit: 'Send message',
      submitting: 'Sending...',
      successTitle: 'Message received',
      successMessage: 'Your message has been sent successfully. Shihab will review it and get back to you.',
      sendAnother: 'Send another message'
    },
    validation: {
      fullNameRequired: 'Full name is required.',
      fullNameLength: 'Full name must be between 2 and 200 characters.',
      emailRequired: 'Email is required.',
      emailInvalid: 'Enter a valid email address.',
      phoneInvalid: 'Enter a valid phone number.',
      subjectRequired: 'Subject is required.',
      subjectLength: 'Subject must be between 3 and 200 characters.',
      messageRequired: 'Message is required.',
      messageLength: 'Message must be between 10 and 4000 characters.'
    },
    errors: {
      generic: 'Could not send your message. Please try again.',
      network: 'Unable to connect. Please check your connection and try again.',
      rateLimited: 'Too many messages were sent from this connection. Please try again later.'
    },
    guidance: {
      title: 'What to include',
      description: 'A few details help make the first reply more useful.',
      items: {
        goal: 'Your main goal (fat loss, muscle building, strength, or general fitness).',
        schedule: 'Your weekly schedule and preferred training format (online or in person).',
        context: 'Any relevant context you want to share, such as experience level.'
      }
    }
  }
} as const

export type PagesTranslation = typeof enPages
