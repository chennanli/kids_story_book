/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({apiKey: process.env.API_KEY});

// Configuration for different image generation services
const IMAGE_SERVICES = {
    QWEN_LOCAL: 'qwen-local',
    GOOGLE_IMAGEN: 'google',
    QWEN_CLOUD: 'qwen-cloud',
    FALLBACK_PLACEHOLDER: 'placeholder'
};

// You can change this to switch between services
let currentImageService = IMAGE_SERVICES.QWEN_LOCAL;

// Backend server configuration
const QWEN_SERVER_URL = 'http://127.0.0.1:5000';

// Style and Character Consistency Configuration
const STYLE_CONSISTENCY = {
    // 统一的基础风格
    baseStyle: "whimsical children's book illustration, cartoon style with grounded realism elements, bright, bold, highly saturated colors",

    // Merry角色的一致性设定
    characterProfile: {
        name: "Merry",
        species: "Giant Sequoia (Sequoiadendron giganteum)",
        personality: "gentle, wise, feminine spirit with a warm, nurturing presence",
        physicalTraits: {
            bark: "distinctive reddish-brown fibrous bark with deep vertical furrows",
            leaves: "bright emerald-green needle-like leaves arranged in spirals",
            shape: "classic conical Christmas tree silhouette, gradually becoming more columnar with age",
            face: "when personified, gentle feminine features with kind, wise eyes",
            size_progression: "tiny seed → small sprout → young sapling → mature tree → ancient giant"
        },
        reference: "inspired by the famous General Grant Tree (National Christmas Tree) in Kings Canyon National Park, California"
    },

    // 环境一致性设定
    environmentProfile: {
        location: "Sierra Nevada mountain forest, Kings Canyon National Park area, California",
        lighting: "warm, golden California mountain sunlight filtering through forest canopy",
        atmosphere: "peaceful, majestic, pristine natural wilderness",
        seasons: "clear seasonal progression from spring growth to winter celebration"
    },

    // 技术参数
    technicalSpecs: {
        aspectRatio: "4:3 children's book format",
        colorPalette: "warm earth tones, vibrant greens, golden sunlight, rich browns",
        artStyle: "consistent cartoon realism suitable for children aged 4-8"
    }
};

// 生成一致性Prompt的函数（简化版，Safari兼容）
function generateConsistentPrompt(originalPrompt, pageNumber, characterStage) {
    // 简化的角色一致性描述
    var characterCore = "Merry, a gentle feminine Giant Sequoia with reddish-brown bark and bright green needles";

    // 简化的成长阶段描述
    var stageDescriptions = {
        'seed': 'as a tiny brown sequoia seed',
        'sprout': 'as a small green sprout with first leaves',
        'sapling': 'as a young sequoia sapling',
        'young_tree': 'as a growing young sequoia tree',
        'mature_tree': 'as a mature sequoia tree',
        'ancient_giant': 'as a massive ancient giant sequoia'
    };

    var stageDescription = stageDescriptions[characterStage] || stageDescriptions['mature_tree'];

    // 组合简化的prompt
    return STYLE_CONSISTENCY.baseStyle + ". " + characterCore + " " + stageDescription + ". " + originalPrompt + ". Consistent character design, same art style throughout series. California forest setting.";
}

// 页面到角色成长阶段的映射
const PAGE_TO_CHARACTER_STAGE: { [key: number]: string } = {
    1: 'ancient_giant',    // 成年的Merry
    2: 'seed',            // 种子状态的Merry
    3: 'seed',            // 等待中的种子
    4: 'seed',            // 被发现的种子
    5: 'seed',            // 被分享的种子
    6: 'seed',            // 被分享的种子
    7: 'seed',            // 被带走的种子
    8: 'seed',            // 降落的种子
    9: 'sprout',          // 开始发芽
    10: 'sprout',         // 刚发芽的状态
    11: 'sapling',        // 小树苗，开始不耐烦
    12: 'sapling',        // 继续等待的小树苗
    13: 'young_tree',     // 年轻的树
    14: 'young_tree',     // 继续成长
    15: 'young_tree',     // 更大的年轻树
    16: 'mature_tree',    // 成熟的树
    17: 'mature_tree',    // 成熟期
    18: 'mature_tree',    // 接近巨大
    19: 'ancient_giant',  // 成为巨树
    20: 'ancient_giant',  // 巨大的树
    21: 'ancient_giant',  // 著名的树
    22: 'ancient_giant'   // 国家圣诞树
};

const bookData = [
  {
    page: 1,
    text: "In the heart of a forest called Megazone, stood a giant, whispering tree. It was so tall, its leafy branches tickled the clouds! It was hard to believe this magnificent tree started as just a tiny seed.",
    prompt: "whimsical children's book illustration, cartoon style with grounded realism elements, bright, bold, highly saturated colors. A colossal, ancient giant sequoia tree, dominating a full-bleed spread, viewed from a dramatic low-angle looking upwards. Its highest leafy branches extend beyond the frame, tickling soft, serene blue clouds. Dappled golden sunlight filters through the lush, rich green canopy. Smaller, vibrant green trees surround its base for scale. The tree has a majestic, wise presence, with subtle movement in its leaves suggesting whispering. Ethereal, inviting lighting."
  },
  {
    page: 2,
    text: "That little seed was named Merry. Long, long ago, tiny Merry snuggled inside a snug, brown cone. \"Oh, how I wish I could pop out and grow into a super-duper big tree!\" she whispered to herself. But she didn't grow, not one bit.",
    prompt: "whimsical children's book illustration, cartoon style with grounded realism elements, bright, bold, highly saturated colors. An intimate close-up vignette of a single, snug brown sequoia cone. Inside, a tiny, glowing sequoia seed, Merry, is nestled, with subtle lines suggesting a hopeful, dreaming expression. The cone's interior shows warm, protective, fibrous textures. Blurred hints of distant forest and light are visible through small cracks. Muted, warm browns and soft oranges dominate, with a soft, ethereal glow emanating from Merry."
  },
  {
    page: 3,
    text: "Merry felt a little sad. There wasn't much sunshine or water reaching her inside the cone; the big trees drank it all up! So, Merry waited, and waited, and waited some more.",
    prompt: "whimsical children's book illustration, cartoon style with grounded realism elements, bright, bold, highly saturated colors. A single-page vignette showing a brown sequoia cone resting isolated on a forest floor, viewed at eye-level. The cone is in a slightly shadowed area, with a lonely dewdrop on it. The forest floor is covered in dry leaves with sparse patches of light. Large, imposing tree trunks loom in the background, casting long shadows. Muted greens, browns, and grays dominate the subdued, somber scene, with only scarce, dappled sunlight breaking through."
  },
  {
    page: 4,
    text: "Until one sunny morning, Chippy the Chipmunk scampered by! Chippy had been searching for yummy snacks all morning when ping! something golden-brown caught his eye. He wiggled his nose closer. \"A sequoia cone! Yum, yum! Delicious nuts inside!\" he squeaked excitedly. \"I'm going to crack it open!\"",
    prompt: "whimsical children's book illustration, cartoon style with grounded realism elements, bright, bold, highly saturated colors. A dynamic single-page illustration. A brown sequoia cone is on the forest floor. Chippy the Chipmunk, vibrant and energetic, is scampering towards it, with an excited expression, wide curious eyes, and an eager posture. A subtle sparkle and glow surround the cone. The forest floor is bathed in warm, abundant sunlight. Vibrant greens for foliage, warm yellows and oranges for the light. Chippy is a warm brown with crisp white stripes, visually popping against the background."
  },
  {
    page: 5,
    text: "The cone was super-duper tough, but Chippy was a determined chipmunk! He used his mighty, sharp teeth to chew and nibble through the thick scales. Crack! Pop! Finally, the seeds tumbled out, including Merry!",
    prompt: "whimsical children's book illustration, cartoon style with grounded realism elements, bright, bold, highly saturated colors. A highly dynamic, action-packed full-bleed spread. Chippy the Chipmunk is intensely gnawing on a tough sequoia cone, which is visibly breaking open. Seeds, including a tiny speck of Merry the sequoia seed, are tumbling out in an explosive burst of motion. Chippy's face shows concentrated determination, with his mighty, sharp teeth prominent. Visual sound effects like jagged lines and small bursts of light emphasize the \"Crack! Pop!\". Wood chips and seed fragments fly around. The forest background is blurred to focus on the action. Dominant warm, energetic colors: vibrant yellows, oranges, and rich browns, with bright highlights."
  },
  {
    page: 6,
    text: "But Chippy wasn't going to eat all the yummy seeds himself. Chirpy the Chickadee swooped down to share the tasty treasure! \"Mmm, what a scrumptious treat!\" Chirpy chirped to Chippy. Chippy didn't mind sharing at all and nodded his little head happily.",
    prompt: "whimsical children's book illustration, cartoon style with grounded realism elements, bright, bold, highly saturated colors. A charming single-page vignette. Chippy the Chipmunk and Chirpy the Chickadee are central figures, sharing scattered sequoia seeds on a sun-dappled forest floor. Chippy looks content and happy, nodding his head. Chirpy swoops down gracefully with a friendly, appreciative expression, her beak open. Soft, inviting light creates a peaceful atmosphere. Warm, gentle yellows and fresh greens dominate the harmonious scene. Chirpy's feathers are bright and distinct."
  },
  {
    page: 7,
    text: "Then, Chirpy picked up some seeds in her tiny beak, including Merry, and whoosh! she flew away.",
    prompt: "whimsical children's book illustration, cartoon style with grounded realism elements, bright, bold, highly saturated colors. A single-page illustration depicting Chirpy the Chickadee in graceful, powerful flight, wings outstretched, viewed from slightly below. A tiny, almost imperceptible speck, Merry the sequoia seed, is held securely in Chirpy's tiny beak. The background is a vast, vibrant blue sky with soft, wispy white clouds. The tops of lush green trees are visible far below, emphasizing height and distance. Calm blues dominate the sky, with bright greens for the treetops. Chirpy's distinct feather colors stand out. Bright, clear lighting."
  },
  {
    page: 8,
    text: "Merry could have been a yummy snack! But plink! she accidentally slipped from Chirpy's beak and landed softly on the other side of the forest. Hooray for Chirpy! Now Merry had her very own sunny patch of earth, with plenty of room to grow!",
    prompt: "whimsical children's book illustration, cartoon style with grounded realism elements, bright, bold, highly saturated colors. A single-page illustration focusing on Merry's landing. A tiny sequoia seed, Merry, lands softly on a sun-kissed patch of rich, moist, healthy earth. A subtle ripple effect emanates from her landing spot. The immediate area is an inviting \"sunny patch\" with tiny nascent blades of grass or a gentle wildflower, suggesting \"plenty of room to grow.\" The sun shines directly and warmly on this spot. A distant, slightly blurred background of trees implies the \"other side of the forest.\" Warm yellows for sunshine, rich dark browns for earth, fresh vibrant greens for new life. Hopeful, nurturing, full of promise."
  },
  {
    page: 9,
    text: "After a sleepy autumn and a cozy, snowy winter, Spring finally danced into the forest! The warm sunshine melted the snow, making sparkling drops of sweet rain that kissed the earth. Wake up, Merry! the earth seemed to say.",
    prompt: "whimsical children's book illustration, cartoon style with grounded realism elements, bright, bold, highly saturated colors. A beautiful full-bleed spread depicting the awakening of spring. The forest floor is covered in patches of melting snow, revealing damp, dark earth. Tiny green sequoia shoots are visibly emerging from the soil. Soft, warm sunlight breaks through the clouds, and gentle rain falls, depicted as sparkling, delicate lines. The background forest is vibrant with nascent life and budding branches. Soft pastels (light blues, whites) for snow, sharply contrasting with emerging vibrant greens and warm yellow sunlight. Sparkling blue droplets for the \"sweet rain.\""
  },
  {
    page: 10,
    text: "And guess what? Merry began to sprout! She was so happy, she wiggled her new little green leaves in the gentle breeze.",
    prompt: "whimsical children's book illustration, cartoon style with grounded realism elements, bright, bold, highly saturated colors. A close-up, intimate single-page vignette of Merry's triumphant sprouting. Her first tiny, vibrant green sequoia sprout pushes determinedly through rich, moist, healthy earth. The sprout has a tiny, joyful face on its delicate stem. Her new little green leaves are clearly visible, wiggling with subtle motion lines and a slight upward tilt, conveying immense happiness. Tiny pebbles or dew drops are around her base. A gentle breeze is indicated by swaying grass blades. Fresh, bright, highly saturated greens for Merry's leaves contrast sharply with the dark browns of the earth. Soft, warm sunlight illuminates her."
  },
  {
    page: 11,
    text: "Merry always dreamed of being a giant tree, like the ones way over on the other side of the big mountain. Inch by inch, year after year, Merry grew. But it felt sooooo slow. \"Awww... when will I be as tall as them?\" Merry sighed, looking at the tall trees far away.",
    prompt: "whimsical children's book illustration, cartoon style with grounded realism elements, bright, bold, highly saturated colors. A full-bleed spread with a split focus. In the foreground, Merry, a small sequoia sapling, stands in a sunny, vibrant green forest. The sapling has a subtle, impatient face on its thin trunk, looking upwards with a slightly slumped posture and gently drooping leaves, conveying a sigh of impatience. On the distant horizon, a big mountain is visible, with towering, majestic giant sequoia trees silhouetted against it in softer blues and purples, emphasizing the vastness of her dream. Warm sunlight illuminates the foreground, but the overall mood is tinged with longing and the slow passage of time."
  },
  {
    page: 12,
    text: "Many more years spun by, and Merry learned to be patient. She loved the warm sunshine on her leaves, the gentle whisper of the wind, the refreshing rain, and all her birdy friends flitting around. She grew into a strong, young tree! Soon, she was taller than the other trees right around her. She even made new friends with curious deer and happy birds!",
    prompt: "whimsical children's book illustration, cartoon style with grounded realism elements, bright, bold, highly saturated colors. A vibrant full-bleed spread. Merry, now a noticeably taller and stronger young sequoia tree, stands as the central figure, radiating health, with a happy, friendly face on her growing trunk. Various animal friends interact playfully around and within her: birds flit energetically through her branches, and curious, gentle deer are near her base. The forest is vibrant, healthy, and thriving, bathed in warm, abundant sunlight. Subtle harmonious movement in her lush, deep green leaves suggests a gentle whisper of wind, and sparkling, delicate droplets indicate refreshing rain. Warm yellows and oranges for sunlight, soft clear blues for the sky. The overall palette is harmonious and joyful."
  },
  {
    page: 13,
    text: "One super-hot, extra-dry summer day, Merry looked down from her tall height. It hadn't rained in ages, and the ground was hard and crackly. Suddenly, she saw a tiny, bright orange-yellow dot in the distance. Oh no! It was a wildfire!",
    prompt: "whimsical children's book illustration, cartoon style with grounded realism elements, bright, bold, highly saturated colors. A full-bleed spread. Merry, now a tall sequoia tree, stands prominently in the foreground. Her face, set in the bark, shows a look of concern as she looks down. On the distant horizon, a tiny, intensely bright orange-yellow dot glows ominously. The environment depicts a parched, \"super-hot, extra-dry summer day.\" The ground is dry, brittle, and hard-cracked, rendered in muted, dusty browns. The sky is a hazy, oppressive yellow-orange. Merry's upper branches show a subtle tilt or slight darkening of leaves, conveying fear. The distant orange-yellow dot is highly saturated, creating a stark, ominous contrast. Harsh, glaring lighting."
  },
  {
    page: 14,
    text: "In just a few minutes, the fire grew bigger and bigger, creeping closer! As the flames danced taller and brighter, Merry felt a super-hot feeling, even hotter than the sunniest summer day.",
    prompt: "whimsical children's book illustration, cartoon style with grounded realism elements, bright, bold, highly saturated colors. A highly dramatic and intense full-bleed spread. Rapidly growing, towering flames are the primary focal point, aggressively consuming dry undergrowth and moving relentlessly towards Merry the sequoia tree. Merry stands in the mid-ground, her upper branches slightly recoiling, leaves appearing rigid or shadowed. Her face, integrated in her trunk, shows escalating fear, conveying a \"super-hot feeling.\" The forest floor is fully ablaze with dynamic, upward-reaching flames \"dancing taller and brighter.\" Thick, dark smoke billows, obscuring the sky. The air around Merry visibly shimmers with intense heat. Dominant, highly saturated reds, oranges, and yellows explode for the flames, contrasted by a stark, dark, smoky gray and black background. Intense flickering light casts dramatic, dancing shadows."
  },
  {
    page: 15,
    text: "\"Oh no, the fire is coming! What can I do?\" Fear wiggled inside Merry. \"I can't run away like my friends Bunny and Deer! I can't fly like Dr. Woodpecker! I can't even move!\"",
    prompt: "whimsical children's book illustration, cartoon style with grounded realism elements, bright, bold, highly saturated colors. A close-up illustration focusing on the trunk of Merry, a young sequoia tree. Her bark-integrated face shows clear fear. Her lower branches emphasize her rootedness. Subtle visual cues of distress, like tension in her bark lines or a slight trembling in her lower leaves, convey her internal fear. In the smoky distance, smaller, rapidly moving figures of Bunny, Deer, and Dr. Woodpecker are seen fleeing, highlighting Merry's immobility. The immediate ground around Merry is threatened by encroaching flames and smoke. Intense reds, oranges, and yellows of the fire are prominent, mixed with smoky grays and blacks. Harsh, flickering lighting."
  },
  {
    page: 16,
    text: "The fire gobbled up all the dry grass and bushes on the ground. But Merry was a brave tree! She stood tall and strong, holding her leaves high above the flames. Her thick, tough bark became a mighty shield, protecting her heart.",
    prompt: "whimsical children's book illustration, cartoon style with grounded realism elements, bright, bold, highly saturated colors. A powerful full-bleed spread. Merry, a sequoia tree, stands tall and strong, with flames licking at her base, but her upper canopy is proudly held high. Her face on her trunk is set with determination and bravery. Her thick, resilient bark is visually emphasized as a mighty protective shield. Flames are shown aggressively consuming the dry undergrowth around her, but the area directly around her trunk visibly resists. Smoke billows upwards, yet Merry's upper canopy remains distinct. Intense, aggressive reds, oranges, and yellows for the fire contrast sharply with the strong, dark browns of Merry's bark. Her upper leaves, though slightly singed, remain resilient green. Dramatic lighting highlights the battle."
  },
  {
    page: 17,
    text: "When night came, the fire finally curled up and went to sleep. Merry felt the air around her get cool again. Even though she lost a layer of bark and had some smoky marks, she made it! \"I did it!\" she whispered happily.",
    prompt: "whimsical children's book illustration, cartoon style with grounded realism elements, bright, bold, highly saturated colors. A calmer single-page illustration depicting Merry the sequoia tree in the aftermath of the fire. She stands with visible smoky marks and a lost layer of bark, but her overall posture radiates resilience. Her face on the bark shows relief and quiet happiness. A subtle happy \"whisper\" is conveyed through a gentle sway or a single unfurling leaf. The forest floor is scorched and blackened, but the air is clear and cool. The sky above is a calming, dark blue night sky with a few twinkling stars. Cool blues and purples dominate the sky, with dark, muted browns and blacks for the scorched earth. Merry herself is a strong dark brown, with subtle hints of green in her surviving foliage. Soft moonlight creates a serene, reflective atmosphere."
  },
  {
    page: 18,
    text: "Through the years, Merry bravely faced many more tricky times, like very dry summers and even bigger wildfires, and even shaky earthquakes! But she stood tall through them all, growing taller and stronger each time.",
    prompt: "whimsical children's book illustration, cartoon style with grounded realism elements, bright, bold, highly saturated colors. A multi-panel full-bleed spread depicting Merry the sequoia tree's enduring growth through various natural challenges. Panel 1: Merry as a young tree during a \"very dry summer,\" with cracked earth around her and slightly parched leaves, her bark-face looking weary. Panel 2: Merry, slightly larger, facing an \"even bigger wildfire,\" with more intense flames but her face is resolute and standing firm. Panel 3: Merry, growing taller, enduring a \"shaky earthquake,\" with fractured ground but swaying without falling, her face showing enduring strength. Each panel emphasizes her unwavering strength and continued growth. Merry's core greens and browns remain strong throughout."
  },
  {
    page: 19,
    text: "Hundreds and hundreds of years flew by, and Merry grew into a magnificent, giant Sequoia tree! Her big, strong branches became a safe, cozy home for so many birds. They built their nests there and raised their own little families.",
    prompt: "whimsical children's book illustration, cartoon style with grounded realism elements, bright, bold, highly saturated colors. A grand full-bleed spread showcasing Merry as a colossal, ancient giant sequoia tree, dominating the page. Her ancient face on the colossal trunk is wise and welcoming. Her vast, wide branches are filled with numerous bird nests and tiny bird families actively building, feeding chicks, and flitting about. She exudes ancient wisdom, strength, and nurturing comfort. The surrounding forest is lush and thriving, but Merry stands as the undisputed giant. The entire scene is bathed in warm, golden light. Rich, deep greens for Merry's vast canopy, robust browns for her enormous trunk. Warm golden yellows and oranges for the sunlight. Bright, varied colors for the birds. The overall palette is harmonious, vibrant, and full of life."
  },
  {
    page: 20,
    text: "And guess who else lived in her branches? Chickadees! The very same kind of bird that helped Merry land in her perfect spot all those years ago. Waking up to the happy songs of the birds in her branches became Merry's very favorite part of every day.",
    prompt: "whimsical children's book illustration, cartoon style with grounded realism elements, bright, bold, highly saturated colors. A charming close-up vignette focusing on a family of chickadees (one adult, several chicks) nestled comfortably in a sturdy, welcoming branch of Merry, the ancient sequoia. The chickadees are depicted with cheerful, lively expressions, singing or interacting playfully. The wise, kind face of Merry is partially visible on her trunk in the background. The scene conveys continuity and enduring friendship. Soft sunlight filters through the leaves of Merry's vast branches, creating a cozy nook. Soft, harmonious greens and browns for the branch and leaves. The chickadees have their characteristic black, white, and gray markings, with subtle blue or yellow tints. Gentle, warm lighting."
  },
  {
    page: 21,
    text: "One chilly winter morning, Merry woke up to happy shouts and giggles! Merry was surrounded by a big crowd of people, and they proudly called her \"Nature's Christmas Tree!\" because, just like Christmas, Merry's life was full of miracles and made people feel happy and inspired in so many wonderful ways.",
    prompt: "whimsical children's book illustration, cartoon style with grounded realism. A celebratory, festive scene at the base of Merry, the magnificent giant sequoia, now known as the National Christmas Tree. It's a crisp winter day with a dusting of soft snow on the ground and branches. A diverse crowd of people, some in warm modern clothes and others in vintage caroling outfits, are gathered joyfully around the tree, singing and looking up in awe. The massive tree has a gentle, proud face on its trunk. The atmosphere is one of community and wonder, reminiscent of a real-world national park celebration. Bright, warm lighting suitable for a celebration."
  },
  {
    page: 22,
    text: "Since that day, people from all over the world come to visit Merry. They can't stop wondering how truly magical it is to see a tree that is more than 2,000 years old!",
    prompt: "whimsical children's book illustration, cartoon style with grounded realism elements, bright, bold, highly saturated colors. A final, awe-inspiring full-bleed spread. Merry, the ancient giant sequoia, is seen from a slightly more distant perspective, emphasizing her monumental scale within the vast landscape. Her ancient, peaceful face is visible on the trunk. A small group of diverse people are visible at her base, providing a sense of scale. Merry stands as a timeless monument, radiating peace and ancient wisdom. The forest stretches out around her, conveying the passage of time and the continuity of nature. The sky is a serene blue, with the soft glow of a golden sunset or sunrise. Rich, deep, and harmonious natural colors dominate: profound greens, sturdy browns, serene blues, and soft golden light, conveying enduring peace, majesty, and timelessness."
  }
];

const imageCache: { [key: number]: string } = {};
let currentPage = 1;
const totalPages = bookData.length;

// DOM Elements
const pageImage = document.getElementById('page-image') as HTMLImageElement;
const loader = document.querySelector('.loader') as HTMLElement;
const pageText = document.getElementById('page-text');
const pageIndicator = document.getElementById('page-indicator');
const prevButton = document.getElementById('prev-button') as HTMLButtonElement;
const nextButton = document.getElementById('next-button') as HTMLButtonElement;
const serviceSelector = document.getElementById('image-service') as HTMLSelectElement;
const downloadCurrentButton = document.getElementById('download-current') as HTMLButtonElement;
const downloadAllButton = document.getElementById('download-all') as HTMLButtonElement;
const viewSavedButton = document.getElementById('view-saved') as HTMLButtonElement;
const currentStageElement = document.getElementById('current-stage') as HTMLSpanElement;
const consistencyIndicator = document.getElementById('consistency-indicator') as HTMLSpanElement;

// Qwen Local generation (primary service) - Safari兼容版本
function generateImageWithQwenLocal(pageData, pageNumber) {
    return new Promise(function(resolve, reject) {
        try {
            console.log('Using Qwen-Image-Edit (Local) for page ' + pageNumber + '...');

            // 获取角色成长阶段
            var characterStage = PAGE_TO_CHARACTER_STAGE[pageNumber] || 'mature_tree';

            // 生成一致性prompt
            var consistentPrompt = generateConsistentPrompt(pageData.prompt, pageNumber, characterStage);

            console.log('Character stage: ' + characterStage);
            console.log('Enhanced prompt: ' + consistentPrompt.substring(0, 200) + '...');

            var xhr = new XMLHttpRequest();
            xhr.open('POST', QWEN_SERVER_URL + '/generate', true);
            xhr.setRequestHeader('Content-Type', 'application/json');

            xhr.onreadystatechange = function() {
                if (xhr.readyState === 4) {
                    if (xhr.status === 200) {
                        try {
                            var result = JSON.parse(xhr.responseText);
                            if (result.success && result.image_data) {
                                console.log('Local image saved to: ' + result.local_path);
                                resolve(result.image_data);
                            } else {
                                reject(new Error(result.error || 'Unknown error from Qwen server'));
                            }
                        } catch (parseError) {
                            reject(new Error('Failed to parse server response'));
                        }
                    } else {
                        reject(new Error('Qwen server error: ' + xhr.status));
                    }
                }
            };

            xhr.onerror = function() {
                reject(new Error('Network error'));
            };

            xhr.send(JSON.stringify({
                prompt: consistentPrompt,
                page_number: pageNumber,
                character_stage: characterStage,
                consistency_seed: 42,
                style_reference: "children_book_sequoia_merry"
            }));
        } catch (error) {
            console.error('Qwen Local generation error:', error);
            reject(error);
        }
    });
}

// Google Imagen generation (fallback service) - Safari兼容版本
function generateImageWithGoogle(pageData, pageNumber) {
    return new Promise(function(resolve, reject) {
        try {
            console.log('Using Google Imagen for page ' + pageNumber + '...');

            // 获取角色成长阶段并生成一致性prompt
            var characterStage = PAGE_TO_CHARACTER_STAGE[pageNumber] || 'mature_tree';
            var consistentPrompt = generateConsistentPrompt(pageData.prompt, pageNumber, characterStage);

            console.log('Character stage: ' + characterStage);
            console.log('Enhanced prompt for Google: ' + consistentPrompt.substring(0, 200) + '...');

            if (typeof ai === 'undefined' || !ai.models) {
                reject(new Error('Google AI API not available'));
                return;
            }

            ai.models.generateImages({
                model: 'imagen-4.0-generate-001',
                prompt: consistentPrompt,
                config: {
                    numberOfImages: 1,
                    aspectRatio: '4:3',
                    outputMimeType: 'image/jpeg',
                    seed: 42
                }
            }).then(function(response) {
                var base64Image = response && response.generatedImages && response.generatedImages[0] &&
                                 response.generatedImages[0].image && response.generatedImages[0].image.imageBytes;
                if (base64Image) {
                    resolve('data:image/jpeg;base64,' + base64Image);
                } else {
                    resolve(null);
                }
            }).catch(function(error) {
                console.error('Google Imagen error:', error);
                reject(error);
            });
        } catch (error) {
            console.error('Google Imagen error:', error);
            reject(error);
        }
    });
}

// Qwen Image generation (Alibaba Cloud)
async function generateImageWithQwenCloud(pageData: any, pageNumber: number): Promise<string | null> {
    try {
        console.log(`Using Qwen Image for page ${pageNumber}...`);

        // 获取角色成长阶段并生成一致性prompt
        const characterStage = PAGE_TO_CHARACTER_STAGE[pageNumber] || 'mature_tree';
        const consistentPrompt = generateConsistentPrompt(pageData.prompt, pageNumber, characterStage);

        console.log(`Character stage: ${characterStage}`);
        console.log(`Enhanced prompt for Qwen Cloud: ${consistentPrompt.substring(0, 200)}...`);

        // Note: You'll need to add your Alibaba Cloud API key to .env as ALIBABA_API_KEY
        const response = await fetch('https://dashscope.aliyuncs.com/api/v1/services/aigc/text2image/image-synthesis', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${process.env.ALIBABA_API_KEY}`,
                'Content-Type': 'application/json',
                'X-DashScope-Async': 'enable'
            },
            body: JSON.stringify({
                model: 'qwen-image',
                input: {
                    prompt: consistentPrompt
                },
                parameters: {
                    size: '1024*1024',
                    n: 1,
                    seed: 42 // 固定种子确保一致性
                }
            })
        });

        if (!response.ok) {
            throw new Error(`Qwen API error: ${response.status}`);
        }

        const result = await response.json();

        // Qwen API returns a task ID, you need to poll for results
        if (result.output?.task_id) {
            const imageUrl = await pollQwenTask(result.output.task_id);
            return imageUrl;
        }

        return null;
    } catch (error) {
        console.error('Qwen Image error:', error);
        throw error;
    }
}

// Poll Qwen task for completion
async function pollQwenTask(taskId: string): Promise<string | null> {
    const maxAttempts = 30; // 30 seconds max wait

    for (let i = 0; i < maxAttempts; i++) {
        try {
            const response = await fetch(`https://dashscope.aliyuncs.com/api/v1/tasks/${taskId}`, {
                headers: {
                    'Authorization': `Bearer ${process.env.ALIBABA_API_KEY}`
                }
            });

            const result = await response.json();

            if (result.output?.task_status === 'SUCCEEDED') {
                return result.output.results?.[0]?.url || null;
            } else if (result.output?.task_status === 'FAILED') {
                throw new Error('Qwen task failed');
            }

            // Wait 1 second before next poll
            await new Promise(resolve => setTimeout(resolve, 1000));
        } catch (error) {
            console.error('Error polling Qwen task:', error);
            throw error;
        }
    }

    throw new Error('Qwen task timeout');
}

// Fallback placeholder generation
function generatePlaceholderImage(pageNumber: number): string {
    const width = 400;
    const height = 300;
    const backgroundColor = getPageColor(pageNumber);
    const textColor = '333333';

    return `https://via.placeholder.com/${width}x${height}/${backgroundColor}/${textColor}?text=Page+${pageNumber}+Illustration`;
}

// Helper function for placeholder colors
function getPageColor(pageNumber: number): string {
    const colors = [
        'E8F5E8', 'F0E8FF', 'FFF8DC', 'E0F6FF', 'FFE4E1',
        'F0FFF0', 'FDF5E6', 'F5F5DC', 'E6E6FA', 'FFEFD5',
        'F0F8FF', 'FFFACD', 'E0FFFF', 'FFEBCD', 'F5FFFA',
        'FFF0F5', 'F0FFFF', 'FFFAF0', 'F8F8FF', 'FFFFF0',
        'F5F5F5', 'FAFAFA'
    ];
    return colors[(pageNumber - 1) % colors.length];
}

// Main image generation function with fallback logic - Safari兼容版本
function generateImageForPage(pageNumber) {
    return new Promise(function(resolve, reject) {
        try {
            console.log('Generating image for page ' + pageNumber + '...');
            console.log('Current service:', currentImageService);

            var pageData = bookData[pageNumber - 1];
            console.log('Using prompt:', pageData.prompt.substring(0, 100) + '...');

            // Try primary service
            var primaryPromise;
            if (currentImageService === IMAGE_SERVICES.QWEN_LOCAL) {
                primaryPromise = generateImageWithQwenLocal(pageData, pageNumber);
            } else if (currentImageService === IMAGE_SERVICES.GOOGLE_IMAGEN) {
                primaryPromise = generateImageWithGoogle(pageData, pageNumber);
            } else if (currentImageService === IMAGE_SERVICES.QWEN_CLOUD) {
                primaryPromise = generateImageWithQwenCloud(pageData, pageNumber);
            } else {
                // Default to placeholder
                var placeholderUrl = generatePlaceholderImage(pageNumber);
                imageCache[pageNumber] = placeholderUrl;
                resolve(placeholderUrl);
                return;
            }

            primaryPromise.then(function(imageUrl) {
                if (imageUrl) {
                    imageCache[pageNumber] = imageUrl;
                    console.log('Successfully generated image for page ' + pageNumber + ' using ' + currentImageService);
                    resolve(imageUrl);
                } else {
                    // Try fallback
                    tryFallback();
                }
            }).catch(function(primaryError) {
                console.warn('Primary service ' + currentImageService + ' failed:', primaryError);
                tryFallback();
            });

            function tryFallback() {
                var fallbackPromise;
                if (currentImageService === IMAGE_SERVICES.QWEN_LOCAL) {
                    console.log('Falling back to Google Imagen...');
                    fallbackPromise = generateImageWithGoogle(pageData, pageNumber);
                } else if (currentImageService === IMAGE_SERVICES.GOOGLE_IMAGEN) {
                    console.log('Falling back to Qwen Local...');
                    fallbackPromise = generateImageWithQwenLocal(pageData, pageNumber);
                } else {
                    // Use placeholder as final fallback
                    var placeholderUrl = generatePlaceholderImage(pageNumber);
                    imageCache[pageNumber] = placeholderUrl;
                    resolve(placeholderUrl);
                    return;
                }

                fallbackPromise.then(function(fallbackUrl) {
                    if (fallbackUrl) {
                        imageCache[pageNumber] = fallbackUrl;
                        console.log('Successfully generated image for page ' + pageNumber + ' using fallback service');
                        resolve(fallbackUrl);
                    } else {
                        var placeholderUrl = generatePlaceholderImage(pageNumber);
                        imageCache[pageNumber] = placeholderUrl;
                        resolve(placeholderUrl);
                    }
                }).catch(function(fallbackError) {
                    console.warn('Fallback service also failed:', fallbackError);
                    var placeholderUrl = generatePlaceholderImage(pageNumber);
                    imageCache[pageNumber] = placeholderUrl;
                    resolve(placeholderUrl);
                });
            }

        } catch (error) {
            console.error('Image generation failed:', error);
            var placeholderUrl = generatePlaceholderImage(pageNumber);
            imageCache[pageNumber] = placeholderUrl;
            resolve(placeholderUrl);
        }
    });
}

function showLoader(isLoading: boolean) {
    if (loader) loader.style.display = isLoading ? 'block' : 'none';
    if (pageImage) pageImage.style.display = isLoading ? 'none' : 'block';
}

// Download functionality
function downloadImage(imageUrl: string, filename: string) {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

async function downloadCurrentImage() {
    const currentImageUrl = imageCache[currentPage];
    if (!currentImageUrl) {
        alert('No image available for current page. Please generate an image first.');
        return;
    }

    const pageData = bookData[currentPage - 1];
    const filename = `merry_page_${currentPage.toString().padStart(2, '0')}_${pageData.text.substring(0, 20).replace(/[^a-zA-Z0-9]/g, '_')}.png`;

    downloadImage(currentImageUrl, filename);
}

async function downloadAllImages() {
    const availableImages = Object.keys(imageCache).filter(key => imageCache[parseInt(key)]);

    if (availableImages.length === 0) {
        alert('No images available to download. Please generate some images first.');
        return;
    }

    // Download each image with a small delay to avoid overwhelming the browser
    for (let i = 0; i < availableImages.length; i++) {
        const pageNum = parseInt(availableImages[i]);
        const imageUrl = imageCache[pageNum];
        const pageData = bookData[pageNum - 1];
        const filename = `merry_page_${pageNum.toString().padStart(2, '0')}_${pageData.text.substring(0, 20).replace(/[^a-zA-Z0-9]/g, '_')}.png`;

        setTimeout(() => {
            downloadImage(imageUrl, filename);
        }, i * 500); // 500ms delay between downloads
    }

    alert(`Downloading ${availableImages.length} images...`);
}

async function viewSavedImages() {
    try {
        const response = await fetch(`${QWEN_SERVER_URL}/images`);
        if (!response.ok) {
            throw new Error('Failed to fetch saved images');
        }

        const data = await response.json();

        if (data.images && data.images.length > 0) {
            let message = `Found ${data.total} saved images:\n\n`;
            data.images.slice(0, 10).forEach((img: any, index: number) => {
                const sizeKB = Math.round(img.size / 1024);
                const date = new Date(img.created).toLocaleDateString();
                message += `${index + 1}. ${img.filename} (${sizeKB}KB, ${date})\n`;
            });

            if (data.total > 10) {
                message += `\n... and ${data.total - 10} more images`;
            }

            message += `\n\nImages are saved in: ${data.images[0].path.split('/').slice(0, -1).join('/')}/`;

            alert(message);
        } else {
            alert('No saved images found. Generate some images first!');
        }
    } catch (error) {
        console.error('Failed to fetch saved images:', error);
        alert('Could not connect to image server. Make sure the Python server is running.');
    }
}

function renderPage(pageNumber) {
    if (!pageText || !pageIndicator || !prevButton || !nextButton || !pageImage) return;

    currentPage = pageNumber;
    const pageData = bookData[pageNumber - 1];

    // Update text and indicator
    pageText.textContent = pageData.text;
    pageIndicator.textContent = `Page ${currentPage} of ${totalPages}`;

    // Update character stage display
    const characterStage = PAGE_TO_CHARACTER_STAGE[pageNumber] || 'mature_tree';
    const stageDisplayName = characterStage.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
    if (currentStageElement) {
        currentStageElement.textContent = stageDisplayName;
    }

    // Update consistency indicator
    if (consistencyIndicator) {
        consistencyIndicator.textContent = 'Active';
        consistencyIndicator.style.color = '#28a745'; // Green for active
    }

    // Update button states
    prevButton.disabled = currentPage === 1;
    nextButton.disabled = currentPage === totalPages;

    // Handle image loading - Safari兼容版本
    if (imageCache[currentPage]) {
        pageImage.src = imageCache[currentPage];
        showLoader(false);
    } else {
        showLoader(true);
        generateImageForPage(currentPage).then(function(imageUrl) {
            if (imageUrl && currentPage === pageNumber) { // Check if we are still on the same page
                pageImage.src = imageUrl;
                showLoader(false);
            } else if(currentPage === pageNumber) {
                // Handle image generation failure
                pageImage.alt = "Sorry, the illustration could not be loaded.";
                showLoader(false);
            }
        }).catch(function(error) {
            console.error('Failed to generate image:', error);
            if (currentPage === pageNumber) {
                pageImage.alt = "Sorry, the illustration could not be loaded.";
                showLoader(false);
            }
        });
    }
}

// Event Listeners
prevButton?.addEventListener('click', () => {
    if (currentPage > 1) {
        renderPage(currentPage - 1);
    }
});

nextButton?.addEventListener('click', () => {
    if (currentPage < totalPages) {
        renderPage(currentPage + 1);
    }
});

// Service selector change handler
serviceSelector?.addEventListener('change', (e) => {
    const target = e.target as HTMLSelectElement;
    const newService = target.value;

    console.log(`Switching image service from ${currentImageService} to ${newService}`);

    if (newService === 'qwen-local') {
        currentImageService = IMAGE_SERVICES.QWEN_LOCAL;
    } else if (newService === 'google') {
        currentImageService = IMAGE_SERVICES.GOOGLE_IMAGEN;
    } else if (newService === 'qwen-cloud') {
        currentImageService = IMAGE_SERVICES.QWEN_CLOUD;
    } else if (newService === 'placeholder') {
        currentImageService = IMAGE_SERVICES.FALLBACK_PLACEHOLDER;
    }

    // Clear cache to force regeneration with new service
    Object.keys(imageCache).forEach(key => delete imageCache[parseInt(key)]);

    // Regenerate current page
    renderPage(currentPage);
});

// Download button event listeners
downloadCurrentButton?.addEventListener('click', downloadCurrentImage);
downloadAllButton?.addEventListener('click', downloadAllImages);
viewSavedButton?.addEventListener('click', viewSavedImages);

// Initial load
document.addEventListener('DOMContentLoaded', () => {
    renderPage(1);
});