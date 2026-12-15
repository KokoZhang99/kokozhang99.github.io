/**
 * Koko Zhang Portfolio Data
 * 作品集数据配置文件：首页保持纯视觉封面展示，所有文字介绍、外链与单图配文仅在详情页呈现。
 */

window.PORTFOLIO_DATA = {
  siteTitle: "Koko Zhang",
  subtitle: "Illustration, Comics, Hand Drawing & Photography",
  about: {
    image: "images/about/IMG_2411.jpeg",
    name: "Koko Zhang",
    tagline: "Illustration & Design",
    bio: [
      "Koko Zhang is an illustrator based in Shenzhen, China. She holds a master's degree in Illustration from Edinburgh College of Art and brings a unique perspective to her work with her background in environmental design. Currently, she serves as a management personnel at China Merchants.",
      "Koko is passionate about creating illustrations that capture the essence of landscapes and architecture. Her work is deeply inspired by her fascination with nature, history, and botanical themes. Through her explorations of diverse places, she not only discovers the world around her but also embarks on a journey of self-discovery, constantly seeking new adventures and creative inspiration."
    ],
    education: [
      {
        period: "2021 – 2022",
        degree: "MA Illustration",
        school: "The University of Edinburgh"
      },
      {
        period: "2016 – 2020",
        degree: "BA Environmental Design",
        school: "Sichuan University"
      }
    ],
    contact: [
      {
        label: "Email",
        text: "kokozhangart@outlook.com",
        href: "mailto:kokozhangart@outlook.com"
      },
      {
        label: "Instagram",
        text: "@kokozhang_illu",
        href: "https://www.instagram.com/kokozhang_illu/"
      }
    ],
    contributions: [
      {
        year: "2023",
        title: "Calton Hill, Jupiter Artland, The Sheep",
        detail: "Zhang, Y. (2023). Traveler Magazine, (05), 160."
      },
      {
        year: "2023",
        title: "We Love Edinburgh, Victoria Street",
        detail: "Zhang, Y. (2023). Traveler Magazine, (01), 160."
      },
      {
        year: "2022",
        title: "Edinburgh College of Art Graduate Show",
        detail: "ECA Evolution House, Edinburgh, UK"
      },
      {
        year: "2020",
        title: "“The Following Day” — Exhibition of Youth Artworks",
        detail: "Yin Shi Gallery, Chengdu, China"
      }
    ],
    publications: [
      {
        year: "2018",
        citation:
          "Zhang, Y., Fan, X., & Sun, Y. (2018). Safety management solutions for university art laboratories: A case study of Sichuan University's Art Experiment Center. Drama House, (05), 154–155."
      }
    ]
  },
  categories: [
    { id: "all", label: "All Works" },
    { id: "product-stall", label: "Product & Stall", directSeriesId: "product-stall" },
    { id: "exhibition-publication", label: "Exhibition & Publication", directSeriesId: "exhibition-publication" },
    { id: "commercial-cases", label: "Commercial Cases", directSeriesId: "commercial-cases" },
    { id: "illustration", label: "Illustration", hasDropdown: true },
    { id: "comics", label: "Comics", hasDropdown: true },
    { id: "hand-drawing", label: "Hand Drawing", hasDropdown: true },
    { id: "photography", label: "Photography", hasDropdown: true }
  ],
  series: [
    // 1. Product & Stall
    {
      id: "product-stall",
      title: "Product & Stall",
      category: "product-stall",
      categoryLabel: "Product & Stall",
      descriptionHtml: `
        <p>Postcards, greeting cards, coasters, magnets, stickers...</p>
        <p class="desc-stores">
          Offline stores in Edinburgh:
          <a class="inline-link" href="https://www.edinburghart.com/shop-2/product-tag/koko-zhang/" target="_blank" rel="noopener noreferrer">🏠 the Red Door Gallery</a>
          and
          <a class="inline-link" href="https://shop.flamingosaurusrex.com/" target="_blank" rel="noopener noreferrer">🏠 Flamingo Saurus Rex</a><br />
          Online store:
          <a class="inline-link" href="https://www.meetedinburgh.art/" target="_blank" rel="noopener noreferrer">Meet Edinburgh ↗</a>
        </p>
      `,
      cover: "images/product-stall/cover.jpg",
      images: [],
      carousels: [
        {
          title: "Postcards",
          description: "Illustrations of Scotland and Edinburgh landscapes & buildings.",
          images: [
            "images/product-stall/postcards/01.jpg",
            "images/product-stall/postcards/02.jpg",
            "images/product-stall/postcards/03.jpg",
            "images/product-stall/postcards/04.jpg"
          ]
        },
        {
          title: "Greeting Cards",
          description: "Christmas series and landscapes.",
          images: [
            "images/product-stall/greeting-cards/01.jpg",
            "images/product-stall/greeting-cards/02.jpg",
            "images/product-stall/greeting-cards/03.jpg",
            "images/product-stall/greeting-cards/04.jpg"
          ]
        },
        {
          title: "Handmade Magnets & Badges",
          description: "",
          images: [
            "images/product-stall/handmade-magnets-badges/01.jpg",
            "images/product-stall/handmade-magnets-badges/02.jpg",
            "images/product-stall/handmade-magnets-badges/03.jpg",
            "images/product-stall/handmade-magnets-badges/04.jpg"
          ]
        },
        {
          title: "Coasters",
          description: "Inspired by Chinese traditional pattern, and they’re also expanded from my Dream of the Red Chamber series.",
          images: [
            "images/product-stall/coasters/01.jpg",
            "images/product-stall/coasters/02.jpg",
            "images/product-stall/coasters/03.jpg",
            "images/product-stall/coasters/04.jpg",
            "images/product-stall/coasters/05.jpg",
            "images/product-stall/coasters/06.jpg",
            "images/product-stall/coasters/07.jpg",
            "images/product-stall/coasters/08.jpg",
            "images/product-stall/coasters/09.jpg"
          ]
        },
        {
          title: "Calendar",
          description: "",
          images: [
            "images/product-stall/calendar/01.jpg",
            "images/product-stall/calendar/02.jpg",
            "images/product-stall/calendar/03.jpg",
            "images/product-stall/calendar/04.jpg",
            "images/product-stall/calendar/05.jpg",
            "images/product-stall/calendar/06.jpg"
          ]
        },
        {
          title: "Stickers",
          description: "",
          images: [
            "images/product-stall/stickers/01.jpg",
            "images/product-stall/stickers/02.jpg",
            "images/product-stall/stickers/03.jpg",
            "images/product-stall/stickers/04.jpg",
            "images/product-stall/stickers/05.jpg",
            "images/product-stall/stickers/06.jpg",
            "images/product-stall/stickers/07.jpg"
          ]
        },
        {
          title: "Stalls",
          description: "",
          images: [
            "images/product-stall/stalls/01.jpg",
            "images/product-stall/stalls/02.jpg",
            "images/product-stall/stalls/03.jpg",
            "images/product-stall/stalls/04.jpg",
            "images/product-stall/stalls/05.jpg"
          ]
        }
      ]
    },

    // 2. Exhibition & Publication (curated blocks: carousels + single + compact vertical stack + paired magazine carousels)
    {
      id: "exhibition-publication",
      title: "Exhibition & Publication",
      category: "exhibition-publication",
      categoryLabel: "Exhibition & Publication",
      description: "",
      cover: "images/exhibition-publication/cover.jpg",
      images: [],
      editorialBlocks: [
        {
          type: "carousel",
          captionTitle: "2024 Bigger艺术书展",
          captionSub: "2024 Bigger Art Fair",
          images: [
            "images/exhibition-publication/01.jpg",
            "images/exhibition-publication/02.jpg"
          ]
        },
        {
          type: "carousel",
          captionTitle: "2024上海插画艺术节",
          captionSub: "2024 GAF",
          images: [
            "images/exhibition-publication/03.jpeg",
            "images/exhibition-publication/04.jpeg"
          ]
        },
        {
          type: "single",
          captionTitle: "Edinburgh College of Art Graduate Show",
          captionSub: "ECA Evolution House, Edinburgh, UK, 2022",
          linkLabel: "ECA Graduate Show Portfolio ↗",
          linkHref: "https://www.2022.graduateshow.eca.ed.ac.uk/index.php/portfolio/koko",
          images: [
            "images/exhibition-publication/cover.jpg"
          ]
        },
        {
          type: "carousel",
          captionTitle: "Babka",
          captionSub: "20 Brougham Place, Edinburgh, 2022",
          images: [
            "images/exhibition-publication/05.jpg",
            "images/exhibition-publication/06.jpg"
          ]
        },
        {
          type: "carousel",
          captionTitle: "“The Following Day” - Exhibition of Youth Artworks",
          captionSub: "Yin Shi Gallery, Chengdu, China, 2020",
          linkLabel: "View Exhibition Article ↗",
          linkHref: "https://mp.weixin.qq.com/s/EkmwVNpa03RaRaXaUFwaQw",
          images: [
            "images/exhibition-publication/07.jpg",
            "images/exhibition-publication/08.jpg",
            "images/exhibition-publication/09.jpg"
          ]
        },
        {
          type: "carousel",
          captionTitle: "",
          captionSub: "Zhang, Y. (2023). We Love Edinburgh, Victoria Street. Traveler Magazine, (01), 160.",
          images: [
            "images/exhibition-publication/traveler-01/01.jpg",
            "images/exhibition-publication/traveler-01/02.jpg"
          ]
        },
        {
          type: "carousel",
          captionTitle: "",
          captionSub: "Zhang, Y. (2023). Calton Hill, Jupiter Artland, The Sheep. Traveler Magazine, (05), 160.",
          images: [
            "images/exhibition-publication/traveler-05/01.jpg",
            "images/exhibition-publication/traveler-05/02.jpg"
          ]
        }
      ]
    },

    // 3. Commercial Cases
    {
      id: "commercial-cases",
      title: "Commercial Cases",
      category: "commercial-cases",
      categoryLabel: "Commercial Cases",
      description:
        "新宿直邮 is a global shopping platform which provides Japanese products delivery all over the world. You can get snacks, cosmetics and books etc. from it.",
      cover: "images/commercial-cases/cover.jpg",
      images: [
        "images/commercial-cases/cover.jpg",
        "images/commercial-cases/02.jpg",
        "images/commercial-cases/03.jpg",
        "images/commercial-cases/04.jpg",
        "images/commercial-cases/05.jpg",
        "images/commercial-cases/06.jpg",
        "images/commercial-cases/07.jpg"
      ]
    },

    // Illustration
    {
      id: "dream-of-the-red-chamber",
      title: "Dream of the Red Chamber",
      category: "illustration",
      categoryLabel: "Illustration",
      description:
        "The Twelve Beauties of Jinling are twelve of the most beautiful and talented women in the Dream of the Red Chamber which is a traditional Chinese novel. Each of them is different and has a unique personality. They represent the perfect woman in the traditional Chinese aesthetic, but they all end tragically. Portraits for each of them will be made in the style of Art Deco and Chinese traditional patterns will be applied. Figures are based on their plots in the book. An attempt to combine oriental elements with western decorative painting.",
      cover: "images/illustration/dream-of-the-red-chamber/cover.png",
      images: [
        "images/illustration/dream-of-the-red-chamber/cover.png",
        "images/illustration/dream-of-the-red-chamber/01.png",
        "images/illustration/dream-of-the-red-chamber/02.png"
      ]
    },
    {
      id: "edinburgh-buildings",
      title: "Edinburgh Buildings",
      category: "illustration",
      categoryLabel: "Illustration",
      description: "Buildings in candy colours 🍭",
      cover: "images/illustration/edinburgh-buildings/cover.jpg",
      images: [
        "images/illustration/edinburgh-buildings/cover.jpg",
        "images/illustration/edinburgh-buildings/01.jpg",
        "images/illustration/edinburgh-buildings/02.png",
        "images/illustration/edinburgh-buildings/03.jpg",
        "images/illustration/edinburgh-buildings/04.jpg"
      ]
    },
    {
      id: "edinburgh-city",
      title: "Edinburgh City",
      category: "illustration",
      categoryLabel: "Illustration",
      description:
        "This series depicts the beautiful sites in Edinburgh, including Victoria Street, the National Museum of Scotland, the Botanic Garden, Calton Hill with fireworks and the Holyrood House...",
      cover: "images/illustration/edinburgh-city/cover.jpg",
      images: [
        "images/illustration/edinburgh-city/cover.jpg",
        "images/illustration/edinburgh-city/01.jpg",
        "images/illustration/edinburgh-city/02.jpg",
        "images/illustration/edinburgh-city/03.jpg"
      ]
    },
    {
      id: "landscape",
      title: "Landscape",
      category: "illustration",
      categoryLabel: "Illustration",
      description: "",
      cover: "images/illustration/landscape/cover.jpg",
      images: [
        "images/illustration/landscape/cover.jpg",
        "images/illustration/landscape/02.jpg",
        "images/illustration/landscape/03.jpg",
        "images/illustration/landscape/04.jpg",
        "images/illustration/landscape/05.jpg",
        "images/illustration/landscape/06.jpg",
        "images/illustration/landscape/07.jpg",
        "images/illustration/landscape/08.jpg",
        "images/illustration/landscape/09.jpg",
        "images/illustration/landscape/10.png",
        "images/illustration/landscape/11.png",
        "images/illustration/landscape/12.jpg"
      ]
    },
    {
      id: "festival",
      title: "Festival",
      category: "illustration",
      categoryLabel: "Illustration",
      description: "Halloween, Christmas, and the Chinese New Year!",
      cover: "images/illustration/festival/cover.jpg",
      images: [
        "images/illustration/festival/cover.jpg",
        "images/illustration/festival/01.jpg",
        "images/illustration/festival/03.jpg",
        "images/illustration/festival/04.jpg",
        "images/illustration/festival/05.jpg",
        "images/illustration/festival/06.jpg",
        "images/illustration/festival/07.png",
        "images/illustration/festival/08.jpg",
        "images/illustration/festival/09.jpg"
      ],
      captions: {
        "cover.jpg": "Illustration for the Year of Snake 2025",
        "01.jpg": "Illustration for the Year of Horse 2026",
        "03.jpg": "Illustration for the Year of Long 2024\nThe Long appeared at JIULONG ecooL",
        "04.jpg": "Illustration for the Bunny New Year 2023",
        "05.jpg": "Sir Aldridge, the Lord Provost of Edinburgh",
        "06.jpg": "Madame Hou, the Acting Consul General of Edinburgh"
      }
    },
    {
      id: "highlands-impression",
      title: "Highlands Impression",
      category: "illustration",
      categoryLabel: "Illustration",
      description:
        "This series depicts the Highlands landscape in my early style, including clouds, deer, and mountains.",
      cover: "images/illustration/highlands-impression/cover.jpg",
      images: [
        "images/illustration/highlands-impression/cover.jpg",
        "images/illustration/highlands-impression/01.jpg",
        "images/illustration/highlands-impression/02.png",
        "images/illustration/highlands-impression/04.jpg"
      ]
    },
    {
      id: "illustration-for-products",
      title: "Illustration for Products",
      category: "illustration",
      categoryLabel: "Illustration",
      description:
        "Here are some commercial illustration attempts. Not the real collaboration with brands, just my practices :)",
      cover: "images/illustration/illustration-for-products/cover.jpg",
      images: [
        "images/illustration/illustration-for-products/cover.jpg"
      ]
    },
    {
      id: "taoism-and-environment",
      title: "Taoism and Environment",
      category: "illustration",
      categoryLabel: "Illustration",
      layout: "story",
      description:
        "This project combines this ancient oriental philosophy of Taoism with the natural environment and conveys the core ideas of this philosophy: Human follows land, land follows sky, sky follows Taoism, and Taoism follows nature. Illustrations based on four main principles of Taoism guide the relationship between humanity and nature.",
      cover: "images/illustration/taoism-and-environment/cover.jpg",
      images: [
        "images/illustration/taoism-and-environment/cover.jpg",
        "images/illustration/taoism-and-environment/02.jpg",
        "images/illustration/taoism-and-environment/03.jpg",
        "images/illustration/taoism-and-environment/04.jpg"
      ],
      captions: {
        "cover.jpg":
          "1. Respect the Earth\nThe Tao De Jing says: 'Humanity follows the Earth, the Earth follows Heaven, Heaven follows the Tao, and the Tao follows what is natural.' Taoists, therefore, obey the Earth. The Earth respects Heaven, Heaven abides by the Tao, and the Tao follows the natural course of everything. Humans should help everything grow according to its own way. We should cultivate the way of no-action and let nature be itself.",
        "02.jpg":
          "2. Affluence in biodiversity\nTaoism has a unique sense of value in that it judges affluence by the number of different species. If all things in the universe grow well, then a society is a community of affluence. If not, this kingdom is on the decline. This view encourages both government and people to take good care of nature. This thought is a special contribution by Taoism to the conservation of nature.",
        "03.jpg":
          "3. Harmony with nature\nIn Taoism, everything is composed of two opposite forces known as Yin and Yang. The two forces are in a constant struggle within everything. When they reach harmony, the energy of life is created. Someone who understands this point will not exploit nature but will treat it well and learn from it. Obviously, in the long run, the excessive use of nature will bring about disaster, even the extinction of humanity.",
        "04.jpg":
          "4. An extreme can only lead to an opposite direction (retribution)\nIf the pursuit of development runs counter to the harmony and balance of nature, even if it is of great immediate interest and profit, people should restrain themselves from it. Insatiable human desire will lead to the over-exploitation of natural resources. To be too successful is to be on the path to defeat."
      },
      bottomRowImages: [
        "images/illustration/taoism-and-environment/001.jpg",
        "images/illustration/taoism-and-environment/002.jpg",
        "images/illustration/taoism-and-environment/003.jpg",
        "images/illustration/taoism-and-environment/004.jpg"
      ]
    },
    {
      id: "movies",
      title: "Movies",
      category: "illustration",
      categoryLabel: "Illustration",
      description: "<Portrait of a lady on fire>\n<Carol>\n...",
      cover: "images/illustration/movies/cover.JPG",
      images: [
        "images/illustration/movies/cover.JPG",
        "images/illustration/movies/01.jpg"
      ]
    },
    {
      id: "life-drawing",
      title: "Life Drawing",
      category: "illustration",
      categoryLabel: "Illustration",
      description: "Life drawing in the National Gallery of Scotland (colour pencil)",
      cover: "images/illustration/life-drawing/cover.jpg",
      images: [
        "images/illustration/life-drawing/cover.jpg",
        "images/illustration/life-drawing/01.jpg",
        "images/illustration/life-drawing/02.jpg",
        "images/illustration/life-drawing/03.jpg",
        "images/illustration/life-drawing/04.jpg",
        "images/illustration/life-drawing/05.jpg",
        "images/illustration/life-drawing/06.jpg"
      ]
    },
    {
      id: "album-cover",
      title: "Album Cover",
      category: "illustration",
      categoryLabel: "Illustration",
      description: "Teresa Teng\n<Cloud river> · <Story of little town> · <Riverside>\n<Liekkas> · <Por una cabeza>",
      cover: "images/illustration/album-cover/cover.jpg",
      images: [
        "images/illustration/album-cover/cover.jpg",
        "images/illustration/album-cover/01.jpg",
        "images/illustration/album-cover/02.jpg",
        "images/illustration/album-cover/03.jpg",
        "images/illustration/album-cover/04.jpg"
      ]
    },
    {
      id: "cakes",
      title: "Cakes",
      category: "illustration",
      categoryLabel: "Illustration",
      description: "Just cakes 😋.",
      cover: "images/illustration/cakes/cover.jpg",
      images: [
        "images/illustration/cakes/cover.jpg",
        "images/illustration/cakes/01.jpg"
      ]
    },

    // Comics
    {
      id: "ode-to-the-goddess-of-the-mountain",
      title: "Ode to the Goddess of the Mountain",
      category: "comics",
      categoryLabel: "Comics",
      descriptionHtml: `
        <p>A picture book based on a poem written by Qu Yuan &lt;山鬼&gt;.</p>
        <p class="desc-action">
          <a class="editorial-link-pill" href="ode-to-the-goddess-of-the-montain.pdf" target="_blank" rel="noopener noreferrer">Click here for the whole book ↗</a>
        </p>
      `,
      cover: "images/comics/ode-to-the-goddess-of-the-mountain/cover.png",
      images: [
        "images/comics/ode-to-the-goddess-of-the-mountain/cover.png",
        "images/comics/ode-to-the-goddess-of-the-mountain/01.png",
        "images/comics/ode-to-the-goddess-of-the-mountain/02.jpg",
        "images/comics/ode-to-the-goddess-of-the-mountain/03.jpg",
        "images/comics/ode-to-the-goddess-of-the-mountain/04.jpg",
        "images/comics/ode-to-the-goddess-of-the-mountain/05.jpg",
        "images/comics/ode-to-the-goddess-of-the-mountain/06.jpg",
        "images/comics/ode-to-the-goddess-of-the-mountain/07.jpg",
        "images/comics/ode-to-the-goddess-of-the-mountain/08.jpg",
        "images/comics/ode-to-the-goddess-of-the-mountain/09.jpg",
        "images/comics/ode-to-the-goddess-of-the-mountain/10.jpg"
      ]
    },
    {
      id: "subway-records",
      title: "Subway Records",
      category: "comics",
      categoryLabel: "Comics",
      description: "Put on your earphones when you are watching those stupid videos!",
      cover: "images/comics/subway-records/cover.png",
      images: [
        "images/comics/subway-records/cover.png",
        "images/comics/subway-records/01.png",
        "images/comics/subway-records/02.png",
        "images/comics/subway-records/03.png",
        "images/comics/subway-records/04.png",
        "images/comics/subway-records/05.png",
        "images/comics/subway-records/06.png",
        "images/comics/subway-records/07.png",
        "images/comics/subway-records/08.png",
        "images/comics/subway-records/08.gif"
      ]
    },
    {
      id: "the-three-body-problem",
      title: "The Three-Body Problem",
      category: "comics",
      categoryLabel: "Comics",
      description: "A partial rewrite of the novel.",
      cover: "images/comics/the-three-body-problem/cover.jpg",
      images: [
        "images/comics/the-three-body-problem/cover.jpg",
        "images/comics/the-three-body-problem/01.jpg",
        "images/comics/the-three-body-problem/02.jpg"
      ]
    },

    // Hand Drawing
    {
      id: "watercolour",
      title: "Watercolour",
      category: "hand-drawing",
      categoryLabel: "Hand Drawing",
      description: "",
      cover: "images/hand-drawing/watercolour/cover.png",
      images: [
        "images/hand-drawing/watercolour/cover.png",
        "images/hand-drawing/watercolour/01.png",
        "images/hand-drawing/watercolour/02.png",
        "images/hand-drawing/watercolour/03.jpg"
      ]
    },
    {
      id: "colour-pencil",
      title: "Colour Pencil",
      category: "hand-drawing",
      categoryLabel: "Hand Drawing",
      description: "",
      cover: "images/hand-drawing/colour-pencil/cover.jpg",
      images: [
        "images/hand-drawing/colour-pencil/cover.jpg",
        "images/hand-drawing/colour-pencil/01.jpg",
        "images/hand-drawing/colour-pencil/02.jpg",
        "images/hand-drawing/colour-pencil/03.jpg",
        "images/hand-drawing/colour-pencil/04.JPG",
        "images/hand-drawing/colour-pencil/05.JPG",
        "images/hand-drawing/colour-pencil/06.JPG"
      ]
    },
    {
      id: "oil-pastel",
      title: "Oil Pastel",
      category: "hand-drawing",
      categoryLabel: "Hand Drawing",
      description: "",
      cover: "images/hand-drawing/oil-pastel/cover.jpg",
      images: [
        "images/hand-drawing/oil-pastel/cover.jpg",
        "images/hand-drawing/oil-pastel/01.jpg",
        "images/hand-drawing/oil-pastel/02.jpg",
        "images/hand-drawing/oil-pastel/03.jpg",
        "images/hand-drawing/oil-pastel/04.jpg",
        "images/hand-drawing/oil-pastel/05.jpg"
      ]
    },

    // Photography
    {
      id: "nature",
      title: "Nature",
      category: "photography",
      categoryLabel: "Photography",
      description: "",
      cover: "images/photography/nature/cover.jpg",
      images: [
        "images/photography/nature/cover.jpg",
        "images/photography/nature/01.jpg",
        "images/photography/nature/02.jpg",
        "images/photography/nature/03.jpg",
        "images/photography/nature/04.jpg",
        "images/photography/nature/05.jpg",
        "images/photography/nature/06.jpg",
        "images/photography/nature/07.jpg",
        "images/photography/nature/08.jpg",
        "images/photography/nature/09.jpg",
        "images/photography/nature/10.jpg"
      ]
    },
    {
      id: "city",
      title: "City",
      category: "photography",
      categoryLabel: "Photography",
      description: "",
      cover: "images/photography/city/cover.jpg",
      images: [
        "images/photography/city/cover.jpg",
        "images/photography/city/01.jpg",
        "images/photography/city/02.jpg",
        "images/photography/city/03.jpg",
        "images/photography/city/04.jpg",
        "images/photography/city/05.jpg",
        "images/photography/city/06.jpg",
        "images/photography/city/07.jpg",
        "images/photography/city/08.jpg",
        "images/photography/city/09.jpg"
      ]
    },
    {
      id: "portrait",
      title: "Portrait",
      category: "photography",
      categoryLabel: "Photography",
      description: "",
      cover: "images/photography/portrait/cover.jpg",
      images: [
        "images/photography/portrait/cover.jpg",
        "images/photography/portrait/01.jpg",
        "images/photography/portrait/02.jpg",
        "images/photography/portrait/03.jpg",
        "images/photography/portrait/04.jpg",
        "images/photography/portrait/05.jpg",
        "images/photography/portrait/06.jpg",
        "images/photography/portrait/07.jpg"
      ]
    },
    {
      id: "museum",
      title: "Museum",
      category: "photography",
      categoryLabel: "Photography",
      description: "",
      cover: "images/photography/museum/cover.jpg",
      images: [
        "images/photography/museum/cover.jpg",
        "images/photography/museum/01.jpg",
        "images/photography/museum/02.jpg",
        "images/photography/museum/03.jpg",
        "images/photography/museum/04.jpg"
      ]
    }
  ]
};
