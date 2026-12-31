// Edit here. Each project creates one spread and one index entry.
const profile = {
  name: "Avinash Sharma",
  role: "AI / ML Engineer",
  headline: "I build systems that see, listen, and learn.",
  intro: "I’m a computer science student working across computer vision, machine learning, audio analysis and interactive 3D systems.",
  approach: "I start with a baseline, measure how it behaves, then change one part at a time. I want to understand why a model fails before replacing it.",
  education: "B.Tech in Computer Science Engineering, Sarala Birla University, Ranchi · 2023–2027",
  email: "as9577735@gmail.com",
  github: "https://github.com/Hello1803",
  linkedin: "https://www.linkedin.com/in/avinash-sharma-394783294/",
  resume: "resume.pdf"
}
const skills = {
  "Machine learning": "PyTorch, Scikit-learn, Transformers, ArcFace, FPN",
  "Computer vision": "OpenCV, face detection, recognition, embeddings, image processing",
  "Audio & signal": "Librosa, MFCC, EMD, Wav2Vec2, AST, WavLM",
  "Graphics & web": "Three.js, WebGL, Blender, GLB, HTMLMesh",
  "Engineering": "Python, Git, data pipelines, model evaluation, experimentation"
}
const projects = [
  {
    title: "Face Recognition",
    field: "Computer vision",
    tools: "PyTorch · ResNet-18 · ArcFace",
    summary: "How well does a face embedding hold up when a clean training image gives way to a noisy webcam frame?",
    method: "I compared MobileFaceNet and ResNet-18, training from scratch and fine-tuning with different ArcFace margins and scales.",
    note: "I compared 512-dimensional embeddings from same-person and different-person pairs to study collapse and choose a match threshold.",
    photo: "match",
    caption: "Comparing two photographs in my desktop app",
    build: "I trained ResNet-18 on 1,378 identities from VGGFace2. The detector provides a 128 × 128 crop. I normalize the embedding and compare pairs using cosine similarity.",
    detail: "The best accuracy in my threshold sweep was about 92.3% at 0.20. The ROC-AUC was 0.961. A camera with different lighting needs its own threshold check.",
    url: "https://github.com/Hello1803/ResNet18-Face-Recognition"
  },
  {
    title: "Face Detection",
    field: "Computer vision",
    tools: "WiderFace · FPN · Anchors",
    summary: "I built a face detector for both close-up selfies and classroom photographs with 15 to 30 faces.",
    method: "A custom convolutional backbone feeds a top-down feature pyramid. I assigned smaller anchors to higher-resolution maps so tiny faces retain more detail.",
    note: "I tested the effects of low light, cropping and padding on 640-pixel inputs, with CPU validation in mind.",
    photo: "detection",
    caption: "Detector output on a group photograph",
    build: "I trained on more than 20,000 images from WIDER FACE and WFLW. Augmentation introduced changes in blur, rotation and lighting.",
    detail: "At 640 × 640, padding keeps the image proportions intact. P3, P4 and P5 each handle a different scale. I checked missed faces near borders and in dim light.",
    url: "https://github.com/Hello1803/Custom-FPN-FaceDetector"
  },
  {
    title: "Voice Analysis",
    field: "Audio ML",
    log: "I used MFCCs to describe the spectrum and empirical mode decomposition to study changes in the signal over time. For comparison, I extracted learned features with Wav2Vec2 and the Audio Spectrogram Transformer.",
    tools: "MFCC · EMD · Wav2Vec2 · AST · SVM",
    summary: "I compared acoustic measurements and learned audio features on recordings from polyp, cyst and laryngitis datasets.",
    method: "I studied pitch, jitter, shimmer and decomposed signals alongside transformer representations, comparing an SVM with a random forest baseline.",
    note: "One SVM configuration reached about 89.9% accuracy on the cyst dataset. Results varied across datasets and feature choices.",
    build: "During my BIT Mesra internship, I also built an STM32 system to stream microphone samples to a host computer. That let me work on the path from recording to inference.",
    detail: "The 89.9% result describes one dataset and classifier configuration. It does not establish performance on new speakers or other conditions.",
  },
  {
    title: "Three.js Portfolio",
    field: "Real-time graphics",
    tools: "Blender · WebGL · HTMLMesh",
    summary: "My previous portfolio placed a working tablet inside a 3D landscape. Visitors could read the site on its screen.",
    method: "I modeled the environment in Blender, loaded GLB assets in Three.js and used HTMLMesh for the tablet surface.",
    note: "Day and night skies, changing light, leaves and fireflies brought the landscape to life with lightweight procedural effects.",
    photo: "landscape",
    caption: "The tablet interface in the original WebGL scene",
    build: "I used raycasting to translate a click in the 3D scene into an interaction on the tablet. I split the landing page and the heavier scene into separate Vite entries.",
    detail: "A single interface did not work equally well on phones and large displays. That experience led me to build this journal with a separate lightweight phone layout.",
    url: "https://github.com/Hello1803/threejs-portfolio",
    demo: "https://threejs-portfolio-c70.pages.dev/"
  },
  {
    title: "Kolam Generator",
    field: "Procedural geometry",
    tools: "Python · Curves · Symmetry",
    summary: "I wanted to find out how a small set of rules could reproduce the flowing symmetry of a kolam.",
    method: "I placed points to establish the structure, then used curves and geometric transformations to trace continuous patterns around them.",
    note: "Changing the rules produces new variations while preserving the underlying geometry.",
    photo: "kolam",
    caption: "Pattern generated by my Python program",
    build: "A grid of dots acts as the underlying coordinate system. Curves pass around those dots and repeat across the axes of the pattern.",
    detail: "In the example, a continuous dark line encloses alternating areas of color. Following the curves makes it easier to see how a local rule repeats across the whole drawing.",
    url: "https://github.com/Hello1803/Kolam",
  }
]

// Additional spreads from the résumé. Each side accepts [heading, paragraph] pairs.
const chapters = [
 {title:"Research", left:[
   ["BIT Mesra · Jun–Jul 2026","As a research intern at Birla Institute of Technology, Mesra, I compared methods for extracting features from voice recordings and classifying vocal disorders."],
   ["The question","Which measurements of a voice help a classifier tell the conditions apart?"]
 ],right:[
   ["From microphone to model","I built an STM32 audio capture system that streamed live voice samples to a host computer for inference."],
   ["A separate experiment","I also built a CrewAI assistant to automate analysis and generate recommendations."]
 ]},
 {title:"Cybersecurity",left:[
   ["CID Ranchi · July 2025","I reviewed more than 100 fraud cases using tipline records and the Pratibimb system. I looked for recurring patterns and investigated inconsistencies between records."],
   ["Reporting","I organized case details and fraud amounts in Excel and prepared reports for the team."]
 ],right:[
   ["Cisco · Jul–Aug 2025","During a virtual internship, I completed the Junior Cybersecurity Analyst career path."],
   ["Network practice","I worked through networking and security scenarios in Cisco Packet Tracer."]
 ]},
 {title:"Education",left:[
   ["2023–2027","B.Tech in Computer Science Engineering at Sarala Birla University, Ranchi. My coursework includes algorithms, operating systems, databases and computer networks."],
   ["Bridgeford School","I completed CBSE Class XII in 2023 and Class X in 2021."]
 ],right:[
   ["NPTEL","Fundamentals of Artificial Intelligence"],
   ["Cisco Networking Academy","Introduction to Networks • Switching, Routing, and Wireless Essentials • Enterprise Networking, Security, and Automation"]
 ]}
]


// Add paragraphs here using a page title from the index.
// Each item is [heading, paragraph]. Leave a side empty if it needs no additions.
// Example: About: { left: [['My interests', 'Your text here.']], right: [] }
const pageNotes = {
  Home: { left: [], right: [] },
  About: { left: [], right: [] },
  Skills: { left: [], right: [] },
  Projects: { left: [], right: [] },
  Contact: { left: [], right: [] }
}

// Additional page copy and layout. Edit the wording inside the strings.
function journalPages(){
const skillList = Object.entries(skills).map(pair=>block(...pair))
return [
  ['Home',`<h1>${profile.name}</h1><strong>${profile.role}</strong>`,
   '<header>Selected work</header>'+photo('landscape','My original Three.js portfolio · click to enlarge')+jump('Inside the 3D scene →',projects.findIndex(p=>p.photo==='landscape')+4)+'<p class="desktopNotes">I built a working tablet inside a landscape. This journal continues that experiment with a book whose pages bend as you read.</p>',
   `<p>${profile.headline}</p><div class="desktopNotes">${profile.intro}<br><br>Ranchi, India · Sarala Birla University</div><div class="links">${jump('Projects ↗',3)}${link('Resume',profile.resume)}</div>`],
  ['About',`<h2>About me</h2><p>${profile.intro}</p><div><b>From a model to a system</b><p>In my face recognition work, the first problem was finding a face in a frame. Only then could I compare identities. Working on both steps helped me trace errors back to the detector, crop or embedding.</p></div>`,
    block('What I study','I work with faces, speech and 3D interfaces. I’m especially interested in what changes between a training dataset and a live camera or microphone.')+block('How I work',profile.approach)+block('Education',profile.education)+link('Resume',profile.resume)],
  ['Skills','<h2>Toolkit</h2><p>I use Python to prepare data and train models, then test their behavior in interactive applications.</p>'+skillList.slice(0,2).join(''),'<header>Applied tools</header>'+skillList.slice(2).join('')+block('Embedded systems','STM32 audio capture and host-side inference')],
  ['Projects','<h2>Projects</h2>'+projects.slice(0,3).map(listing).join(''),
    '<header>Graphics & geometry</header>'+projects.slice(3).map((p,i)=>listing(p,i+3)).join('')+block('More field notes','The following chapters cover my internships and education.')+jump('Research →',4+projects.length)],
  ...projects.map((p,i)=>[p.title,
    `<h2>${p.title}</h2><b>${p.tools}</b><p>${p.summary}</p>${extra("Implementation",p.build)}${block("Method",p.method)}<div class="links">${link('Code',p.url)}${link('Demo',p.demo)}</div>`,
    photo(p.photo,p.caption)+extra('Experiment log',p.log)+block('Field notes',p.note)+extra('What I learned',p.detail),'',p.field+' / '+num(i+1)]),
  ...chapters.map(c=>[c.title,'<h2>'+c.title+'</h2>'+c.left.map(x=>block(...x)).join(''),c.right.map(x=>block(...x)).join('')]),
  ['Contact','<h2>Get in touch</h2><p>I’m based in Ranchi, India, and studying computer science at Sarala Birla University.</p><p>Interested in machine learning, computer vision, research or building something technically unusual?</p>',
   '<header>Correspondence</header>'+block('Email','Tell me about your project or share a question about one of the experiments.')+link(profile.email,'mailto:'+profile.email)+link('GitHub',profile.github)+link('LinkedIn',profile.linkedin)+link('Resume',profile.resume)]
]
}

// Desktop props. Edit these values and reload the page. No build needed.
// x increases to the right, y toward the back of the desk. The book occupies
// x -7 to 7 and y -4.7 to 4.7. Angles are counterclockwise in degrees.
// Add or remove rows, or add hidden:true to a row. Scale 1 is original size.
// For prints choose landscape, detection, kolam, match or scores, or use
// file:"my-photo.webp" beside index.html when served over HTTP(S).
// For file:// previews, use the built-in photo names above.
window.deskLayout = {
  notebook: { x:8.55, y:-0.82, angle:-6, scale:1.03 },
  pen: { x:-7.95, y:2.1, angle:9, scale:1 },
  keys: [
    { x:-6.2, y:-5.85, angle:-19, scale:1 }
  ],
  cups: [
    { x:-10.95, y:-1.25, angle:-28, scale:1 }
  ],
  clips: [
    { x:-9.32, y:0.85, angle:31, color:"#c4b8a1" },
    { x:-11.25, y:3.62, angle:-24, color:"#ba8542" },
    { x:4.5, y:-5.45, angle:54 },
    { x:8.45, y:-7.1, angle:23 },
    { x:-7.25, y:5.9, angle:71 }
  ],
  pencils: [
    { x:0.76, y:-5.56, angle:7, color:"#285052" },
    { x:3.68, y:-7.78, angle:-17, color:"#9f4b28" },
    { x:-10.04, y:4.12, angle:69, color:"#9a2920" }
  ],
  prints: [
    { x:-5.2, y:7.7, angle:12, photo:"landscape" },
    { x:1.55, y:7.11, angle:-9, photo:"kolam" },
    { x:12.27, y:2.2, angle:-19, photo:"match" }
  ]
}
