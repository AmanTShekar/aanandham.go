"use client";
import { useState, useEffect, useRef, useMemo } from 'react';

const CONTAINER = { maxWidth: '1440px', margin: '0 auto', width: '100%' };
const IMG_FILL = { width: '100%', height: '100%', objectFit: 'cover' };
const SECTION_PAD = { position: 'relative', padding: '110px clamp(20px, 4vw, 48px)', background: '#F8F9F5' };

import { motion, AnimatePresence, useScroll, useTransform, LayoutGroup, useMotionValue, useSpring, MotionConfig } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import Footer from '../components/Footer';
import SiteHeader from '../components/SiteHeader';
const BookingEngineModal = dynamic(() => import('../components/BookingEngineModal'), { ssr: false });
import { useAuth } from '../hooks/useAuth';
import { INITIAL_ALL_CAMPS, getAllCamps, getInitialCamps, saveAllCamps } from '../lib/campsData';
import { inr } from '../lib/utils';
import { waLink } from '../lib/whatsapp';
import { GraduationCap, Building2, Tent, Flame, Check, ChevronLeft, ChevronRight, ChevronDown, Download, Play, ShieldCheck, Stethoscope, Truck, Heart, MapPin, Clock, Zap, Camera, Search, MessageCircle, Star, Sunrise, Footprints, PersonStanding, Telescope, Leaf, Mountain, Waves, Link2 } from 'lucide-react';
import { WhatsAppIcon, InstagramIcon } from '../components/common/BrandIcons';
import { loadTestimonialsFromStorage } from '../lib/testimonialsCore';
import VerifiedStayBadge from '../components/common/VerifiedStayBadge';
import { SkeletonCampGrid, AssetImage } from '../components/common/SkeletonLoader';

// ── OVERVIEW HIGHLIGHTS DATA (Ref Screenshot 3 Batch 2 - media_1786655246018.png) ──
const OVERVIEW_HIGHLIGHTS = [
    {
        img: '/images/high-altitude-ridge-tent.jpg',
        title: 'Live in a High-Altitude Ridge Tent',
        sub: 'Stay options for solo travelers, couples, and groups',
        objectPosition: 'center 60%'
    },
    {
        img: '/images/sunrise-cloud-treks.jpg',
        title: 'Sunrise Peaks & Cloud Bed Treks',
        sub: 'Guided ridge walks through misty tea valleys',
        objectPosition: 'center 70%'
    },
    {
        img: '/images/acoustic-campfires-bbq.jpg',
        title: 'Acoustic Campfires & Live BBQ',
        sub: 'Starlit night sessions under pristine mountain skies',
        objectPosition: 'center center'
    }
];

// ── PROGRAM SCHEDULE DATA (2-Day / 1-Night Wilderness Expedition) ──
const PROGRAM_DAYS = [
    {
        day: 'Day 1',
        title: 'Check-in, Sunset Ridge Hike & Campfire BBQ',
        subtitle: 'Sanctuary Arrival, Highland Ridge Exploration & Starlit Dinner',
        badge: 'Day 01 · Afternoon to Night',
        tags: ['Gated Sanctuary', 'Sunset Ridge Hike', 'Live Mountain BBQ', 'Stargazing Deck'],
        schedule: [
            {
                time: '02:00 PM',
                title: 'Sanctuary Check-in & Welcome Spiced Tea',
                desc: 'Arrive at the mountain sanctuary basecamp, welcome organic herbal drinks, and check-in to high-altitude dome pods, glamping cabins, or ridge tents.'
            },
            {
                time: '04:30 PM',
                title: 'Guided Sunset Ridge Hike',
                desc: 'Panoramic nature hike along scenic highland ridges overlooking expansive water bodies, misty peaks, and rolling tea valleys.'
            },
            {
                time: '07:00 PM',
                title: 'Roaring Campfire & Acoustic Circle',
                desc: 'Gather around the open campfire under pristine, zero light-pollution mountain skies with music and storytelling.'
            },
            {
                time: '08:30 PM',
                title: 'Live Mountain BBQ & Authentic Regional Dinner',
                desc: 'Freshly prepared barbecue skewers followed by a warm, authentic regional buffet dinner.'
            },
            {
                time: '10:30 PM',
                title: 'Stargazing & Alpine Rest',
                desc: 'Quiet hours with thermal blankets, clean en-suite washrooms with hot water, and peaceful alpine sleep.'
            }
        ]
    },
    {
        day: 'Day 2',
        title: 'High-Altitude Sunrise Safari & Heritage Trail',
        subtitle: 'Mountain Ridge Summit Access, Golden Cloud Bed Sunrise & Plantation Heritage',
        badge: 'Day 02 · Dawn to Departure',
        tags: ['High-Altitude Summit Access', '4x4 Off-Road Safari', 'Cloud Bed Sunrise', 'Heritage Plantation Trail'],
        schedule: [
            {
                time: '04:30 AM',
                title: 'Dawn Wakeup & Hot Spiced Tea',
                desc: 'Crisp mountain morning wakeup call with steaming hot spiced hill tea.'
            },
            {
                time: '05:00 AM',
                title: '4x4 Off-Road Jeep Convoy Climb',
                desc: 'Rugged 4x4 mountain safari traversing scenic highland tracks to panoramic viewpoint peaks and ridge summits.'
            },
            {
                time: '06:15 AM',
                title: 'Legendary Sunrise Above the Clouds',
                desc: 'Witness the breathtaking golden cloud bed sunrise over infinite valleys and the Western Ghats mountain ridges.'
            },
            {
                time: '08:00 AM',
                title: 'Historic Mountain Estate & Heritage Trail',
                desc: 'Guided plantation nature walk exploring historic tea, coffee & spice estates and heritage processing traditions.'
            },
            {
                time: '09:30 AM',
                title: 'Traditional Basecamp Breakfast',
                desc: 'Freshly prepared hot South Indian breakfast (Appam, Stew, Dosa, and fresh fruits).'
            },
            {
                time: '11:00 AM',
                title: 'Wrap-up & Checkout',
                desc: 'Departure with unforgettable summit memories and your new wilderness tribe.'
            }
        ]
    }
];

// ── WHY AANANDHAM.GO PILLARS DATA (Expedition Tag Field Notes) ──
const WHY_AANANDHAM_PILLARS = [
    {
        id: 'safety',
        badge: '100% Verified Safe',
        serial: 'EXP-TAG · 01',
        seal: 'VERIFIED SAFE',
        tagline: 'Gated Grounds & En-suite Washrooms',
        title: '100% Female & Family-Safe',
        fullTitle: '100% Female & Family-Safe Campgrounds',
        desc: 'We eliminate the roughness from wilderness camping. Every campsite features private gated perimeters, dedicated on-site female & male coordinators, clean western washrooms with running hot water, and 24/7 power backup.',
        image: '/images/munnar-mist-valley-wide.jpg',
        stat: '350+ Solo Female Campers',
        statIcon: ShieldCheck,
        rotation: '-1.2deg',
        paperBg: '#FFFDF6',
        accentColor: '#166534',
        highlights: ['Gated Private Perimeter', '24/7 Guides On-Site', 'Modern Western Washrooms & Hot Water', 'Zero-Tolerance Safety Protocol']
    },
    {
        id: 'offroad',
        badge: '7,900 FT Summit Access',
        serial: 'EXP-TAG · 02',
        seal: 'SUMMIT ACCESS',
        tagline: 'Exclusive 4x4 Off-Road Fleet',
        title: 'High-Altitude 4x4 Convoys',
        fullTitle: 'High-Altitude 4x4 Off-Road Convoys',
        desc: 'Our fleet of verified 4x4 off-road Mahindra jeeps takes you through rugged private tea estate tracks, crossing rolling cloud valleys to untouched summit vistas where ordinary transport cannot go.',
        image: '/images/high-altitude-4x4-convoy.jpg',
        stat: '7,900 FT Highest Camp',
        statIcon: Truck,
        rotation: '1.4deg',
        paperBg: '#FAF8EE',
        accentColor: '#B45309',
        highlights: ['Verified 4x4 Convoy Fleet', 'Professional Mountain Drivers', 'Private Tea Ridge Permits', 'Sunrise Peak Access']
    },
    {
        id: 'marshals',
        badge: 'Experienced Mountain Guides',
        serial: 'EXP-TAG · 03',
        seal: 'LOCAL GUIDES',
        tagline: 'Native Western Ghats Explorers',
        title: 'Experienced Local Guides',
        fullTitle: 'Experienced Local Mountain Guides',
        desc: 'Led by Western Ghats natives who grew up traversing these mist valleys. They know every hidden viewpoint, weather shift, and tea trail, keeping the group comfortable, safe, and moving at an easy pace.',
        image: '/images/experienced-local-guides.jpg',
        stat: 'Native Valley Guides',
        statIcon: Footprints,
        rotation: '-1.0deg',
        paperBg: '#F7FAF4',
        accentColor: '#047857',
        highlights: ['Native Mountain Guides', 'Comfortable Trail Pacing', 'Basic First-Aid on Trail', 'Local Stories & Hidden Trails']
    },
    {
        id: 'stargazing',
        badge: 'Milky Way Stargazing',
        serial: 'EXP-TAG · 04',
        seal: 'STARGAZING',
        tagline: 'High-Altitude Night Skies',
        title: 'Milky Way Stargazing',
        fullTitle: 'Zero-Light-Pollution Milky Way Stargazing',
        desc: 'Experience crystal-clear night skies above 6,500 FT. Away from city lights and smog, watch the Milky Way, meteor showers, and endless constellations right outside your tent.',
        image: '/images/stargazing-night-skies.jpg',
        stat: 'Zero Light Pollution',
        statIcon: Telescope,
        rotation: '1.2deg',
        paperBg: '#F5F8FC',
        accentColor: '#1E40AF',
        highlights: ['Milky Way & Clear Constellations', 'Zero City Light Pollution', 'Telescope Moon Observation', 'High-Altitude Night Ridge Decks']
    }
];

// ── HOLISTIC EXPERIENCE DATA (Authentic Aanandham Wilderness Pillars) ──
const EXPERIENCE_ITEMS = [
    {
        category: 'Summit & Treks',
        title: 'Sunrise Peaks & Cloud Bed Hikes',
        desc: 'Hike along misty tea ridges to high-altitude summit viewpoints. Breathe in crisp alpine air as golden morning clouds roll beneath your feet across majestic mountain ridges.',
        icon: Sunrise
    },
    {
        category: 'Campfire & Nights',
        title: 'Acoustic Campfires & Stargazing',
        desc: 'Gather around roaring woodfire pits under pristine, zero light-pollution dark skies. Enjoy live BBQ skewers, acoustic jam circles, and telescope stargazing.',
        icon: Flame
    },
    {
        category: 'Heritage & Culture',
        title: 'Estate Heritage & Spice Trails',
        desc: 'Walk through lush high-altitude tea & spice estates. Learn heritage processing traditions with local guides and savor authentic forest-to-table dining.',
        icon: Leaf
    },
    {
        category: '4x4 Off-Road Safari',
        title: 'Rugged Mahindra 4x4 Convoys',
        desc: 'Tackle rugged mountain estate tracks in certified 4x4 jeeps. Traverse misty ridgelines, cross forest streams, and take in endless panoramic valley vistas.',
        icon: Truck
    }
];

// ── KERALA WILDERNESS & CAMPSITES DATA ──
const KERALA_WILDERNESS_GALLERY = [
    {
        id: 'kolukkumalai',
        name: 'Kolukkumalai Sunrise Ridge',
        location: 'Munnar, Kerala',
        altitude: '7,900 FT',
        category: 'High-Altitude 4x4 Safari',
        img: '/images/high-altitude-4x4-convoy.jpg',
        badge: 'Highest Organic Tea Camp'
    },
    {
        id: 'suryanelli',
        name: 'Suryanelli Valley Glamp Pods',
        location: 'Suryanelli, Idukki',
        altitude: '6,500 FT',
        category: 'Private Ridge Glamping',
        img: '/images/high-altitude-ridge-tent.jpg',
        badge: 'Starlit Pod Stays'
    },
    {
        id: 'phantom-head',
        name: 'Phantom Head Peak & Ridge',
        location: 'Munnar, Kerala',
        altitude: '6,800 FT',
        category: 'Guided Sunset Trek',
        img: '/images/phantom-head-trekking.jpg',
        badge: '360° Mountain Vista'
    },
    {
        id: 'anayirangal',
        name: 'Anayirangal Lake Mist Campsite',
        location: 'Munnar Valley, Kerala',
        altitude: '5,500 FT',
        category: 'Lakeside Wilderness',
        img: '/images/anayirangal-elephant-lake.jpg',
        badge: 'Elephant Corridor Views'
    },
    {
        id: 'vagamon',
        name: 'Vagamon Pine Valley Meadows',
        location: 'Vagamon, Idukki',
        altitude: '4,800 FT',
        category: 'Pine Forest Glamping',
        img: '/images/services/munnar-emerald-hills.jpg',
        badge: 'Fog & Mist Trails'
    },
    {
        id: 'wayanad',
        name: 'Wayanad 900 Kandi Rain Canopy',
        location: 'Wayanad, Kerala',
        altitude: '3,200 FT',
        category: 'Canopy & Treehouse Treks',
        img: '/images/services/munnar-mist-ridge.jpg',
        badge: 'Deep Rainforest'
    }
];

// ── CUSTOM ARRANGEMENTS & EVENTS DATA (Roughed-Up Scotch-Taped Paper Scraps) ──
const EVENT_ARRANGEMENTS = [
    {
        tagCode: 'SCRAP · 01',
        stamp: '✓ SQUAD EXPEDITION',
        stampColor: '#B45309',
        accentColor: '#D97706',
        btnBg: '#E5A93B',
        iconClass: GraduationCap,
        title: 'College & Youth Expeditions',
        badge: 'Squad Groups (10-80 pax)',
        desc: 'Curated high-energy student treks with budget-friendly tents, acoustic campfires, guided ridge hikes, and dedicated safety marshals.',
        rotation: '-2.2deg',
        tapeAngle: '-3deg',
        paperBg: '#FFF9E8',
        borderTint: 'rgba(217, 119, 6, 0.3)',
        statPill: '✦ 10-80 Pax Capacity',
        marginalNote: 'Direct 4x4 convoy pickup from transit base points.',
        features: ['Discounted group rates', '4x4 Convoy coordination', 'Campfire & acoustic mic setup', 'Strict safety & medical support']
    },
    {
        tagCode: 'SCRAP · 02',
        stamp: '✓ OFFSITE PRO',
        stampColor: '#047857',
        accentColor: '#059669',
        btnBg: '#10B981',
        iconClass: Building2,
        title: 'Corporate Ridge Offsites',
        badge: 'Team Building & Strategy',
        desc: 'Step out of boardrooms into the clouds. High-altitude glamping, off-road team challenges, outdoor strategy sessions, and curated dining.',
        rotation: '2.5deg',
        tapeAngle: '2.8deg',
        paperBg: '#EDF8EE',
        borderTint: 'rgba(16, 185, 129, 0.3)',
        statPill: '✦ Custom Schedules',
        marginalNote: 'Projector & presentation setups under starlight.',
        features: ['Executive glamp suites', 'Outdoor team-building games', 'Projector & sound gear', 'Custom chef-curated menus']
    },
    {
        tagCode: 'SCRAP · 03',
        stamp: '✓ SOLO TRIBE',
        stampColor: '#C2410C',
        accentColor: '#EA580C',
        btnBg: '#F97316',
        iconClass: Tent,
        title: 'Strangers Camp Meet',
        badge: 'Weekend Community Camp',
        desc: 'Travel alone and leave with a tribe. Safe, vibrant weekend camps where solo travelers bond over stargazing, icebreakers, and ridge sunrises.',
        rotation: '-1.8deg',
        tapeAngle: '-2.2deg',
        paperBg: '#FFF1E8',
        borderTint: 'rgba(234, 88, 12, 0.3)',
        statPill: '✦ 45%+ Solo Attendees',
        marginalNote: 'Dedicated female camp leads & safe grounds.',
        features: ['Icebreaker games & trails', 'Dedicated female marshals', 'Telescope stargazing deck', 'Instant tribe WhatsApp group']
    },
    {
        tagCode: 'SCRAP · 04',
        stamp: '✓ BESPOKE',
        stampColor: '#7E22CE',
        accentColor: '#9333EA',
        btnBg: '#A855F7',
        iconClass: Flame,
        title: 'Private Ridge Celebrations',
        badge: 'Bespoke Arrangements',
        desc: 'Celebrate birthdays, pre-weddings, and milestones amidst mist and mountain ridges with drone cinematography and starlit barbecue dinners.',
        rotation: '2.1deg',
        tapeAngle: '3.5deg',
        paperBg: '#F8EEFC',
        borderTint: 'rgba(147, 51, 234, 0.3)',
        statPill: '✦ 100% Ridge Privacy',
        marginalNote: '4K Drone cinematography options included.',
        features: ['Exclusive campsite buyout', '4K Drone aerial coverage', 'Acoustic guitarist on request', 'Fairy light & candlelit dinner']
    }
];

// ── 4-STEP BOOKING PROCESS (Ref Screenshot 3 - media_1786656749498.png) ──
const FOUR_STEPS = [
    {
        num: '01',
        title: 'Choose your signature campsite',
        desc: 'Select from high-altitude ridge glamping tents, weatherproof alpine tents, or lakeside ridge cabins tailored for couples, solo travelers, and squads.'
    },
    {
        num: '02',
        title: 'Reserve dates & custom add-ons',
        desc: 'Pick your check-in weekend and personalize your journey with live campfire barbecue platters, private 4x4 off-road convoys, or mountain yoga.'
    },
    {
        num: '03',
        title: 'Confirm booking & receive permits',
        desc: 'Secure your pass with instant confirmation. You’ll receive a verified arrival kit, packing checklist, and direct WhatsApp coordinator access.'
    },
    {
        num: '04',
        title: 'Reach basecamp & conquer peaks',
        desc: 'Arrive at our verified basecamp in Munnar or Wayanad. Our 4x4 Jeep convoy and certified Wilderness First Aid marshals take care of all gear, meals, campfire setups, and guided summit trails — just show up ready for adventure!'
    }
];

// ── TESTIMONIALS DATA (Ref Screenshot 5 - media_1786656749593.png) ──
const TESTIMONIALS = [
    {
        id: 1,
        quote: "Coming from Kochi, I needed a complete escape from work stress. Watching the 7,900 FT Kolukkumalai cloud sunrise with a hot cup of black tea and the campfire vibes was pure peace. The marshals managed everything seamlessly — from the bumpy 4x4 trail to tent safety.",
        author: "Arjun Varma",
        campBadge: "camp '25",
        batchDate: "Aanandham, August 2025",
        avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=ArjunVarma&backgroundColor=b6e3f4"
    },
    {
        id: 2,
        quote: "I was hesitant about traveling solo as a woman, but the Aanandham camp staff made me feel comfortable immediately. Gated perimeter, clean western washrooms with hot water, and great conversations around the campfire. Will definitely return with my college gang.",
        author: "Anjali Menon",
        campBadge: "camp '25",
        batchDate: "Aanandham, March 2025",
        avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=AnjaliMenon&backgroundColor=ffd5dc"
    },
    {
        id: 3,
        quote: "We booked a 16-person team offsite from Infopark Kochi to Suryanelli ridge. Live campfire BBQ at 12°C, starlit acoustic jamming, and morning mist rolling over the tents. Far better than any generic resort stay.",
        author: "Gokul Krishnan & Squad",
        campBadge: "camp '25",
        batchDate: "Aanandham, November 2025",
        avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=GokulKrishnan&backgroundColor=c0aede"
    },
    {
        id: 4,
        quote: "Took my parents and sister to Suryanelli basecamp. The hosts were incredibly respectful and attentive. Authentic Kerala meals, warm insulated bedding, and the 4:30 AM jeep convoy to see the sunrise above the clouds was unforgettable.",
        author: "Dr. Sneha Pillai",
        campBadge: "camp '26",
        batchDate: "Aanandham, January 2026",
        avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=SnehaPillai&backgroundColor=d1d4f9"
    },
    {
        id: 5,
        quote: "The night sky at Suryanelli was unreal — zero light pollution and millions of stars above the ridge. The private dome tent was cozy and the camp team handled forest permits and trail guides without any hassle. 10/10 experience.",
        author: "Nikhil & Devika",
        campBadge: "camp '26",
        batchDate: "Aanandham, February 2026",
        avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=NikhilDevika&backgroundColor=ffdfbf"
    }
];

// ── FAQ DATA (Ref Screenshot 2 - media_1786656749472.png) ──
const FAQ_DATA = [
    {
        id: 'faq-01',
        num: '01',
        question: 'Do I need prior high-altitude trekking or camping experience?',
        answer: 'Not at all! We offer beginner-friendly ridge glamping and scenic walks as well as moderate to challenging summit climbs. Every expedition is guided by certified Wilderness First Aid trek marshals who pace the hike according to the group’s comfort.'
    },
    {
        id: 'faq-02',
        num: '02',
        question: "I'm traveling alone – will I feel out of place?",
        answer: 'Over 45% of our campers and trekkers join solo! Our community-driven Strangers Camp format, shared campfire BBQ, and group icebreaker games make it effortless to meet like-minded nature enthusiasts and build lasting friendships.'
    },
    {
        id: 'faq-03',
        num: '03',
        question: "What's not included in the price?",
        answer: 'The package covers your campsite accommodation, all meals (BBQ dinner + morning breakfast), 4x4 Jeep transfers, guide fees, and forest department entry permits. Personal travel to the basecamp meeting point and personal porterage are not included.'
    },
    {
        id: 'faq-04',
        num: '04',
        question: 'What if the dates don’t work for me?',
        answer: 'We organize custom private batches for groups of 4 or more on any weekday or weekend of the year! Simply reach out to our expedition desk via the Custom Arrangements form or WhatsApp, and we will tailor dates and itineraries for you.'
    },
    {
        id: 'faq-05',
        num: '05',
        question: 'Is the camp safe for travelers?',
        answer: '100% yes. We enforce strict zero-tolerance safety policies, maintain 24/7 on-site female and male camp coordinators, provide private enclosed western washrooms, and station staff at all perimeter points throughout the night.'
    },
    {
        id: 'faq-06',
        num: '06',
        question: 'Can I extend my stay at the villa / glamp?',
        answer: 'Absolutely! You can easily extend your stay at our tea estate glamping pods or combine a high-altitude Kolukkumalai sunrise trek with Vagamon paragliding or Wayanad bamboo rafting. Let us know during booking!'
    }
];

// ── LUXURY HIGH-PERFORMANCE CLEAR REVEAL VARIANTS (Visible & Silky 60FPS) ──
const sectionReveal = {
    hidden: { opacity: 0, y: 36 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] }
    }
};

const fadeInUp = {
    hidden: { opacity: 0, y: 32 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.65, ease: [0.16, 1, 0.3, 1] }
    }
};

const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.12,
            delayChildren: 0.05
        }
    }
};

const cardReveal = {
    hidden: { opacity: 0, y: 32, scale: 0.96 },
    visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] }
    }
};

const fadeInLeft = {
    hidden: { opacity: 0, x: -36 },
    visible: {
        opacity: 1,
        x: 0,
        transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] }
    }
};

const fadeInRight = {
    hidden: { opacity: 0, x: 36 },
    visible: {
        opacity: 1,
        x: 0,
        transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] }
    }
};

// ── HIGH-PERFORMANCE INSTANT CTA BANNER ──
function CtaParallaxBanner({ onOpenBooking, defaultPackage }) {
    return (
        <section 
            id="cta"
            style={{ position: 'relative', padding: '80px clamp(20px, 4vw, 48px) 110px', background: '#F8F9F5' }}
        >
            <div style={CONTAINER}>
                <div 
                    style={{
                        position: 'relative',
                        borderRadius: '40px',
                        overflow: 'hidden',
                        padding: 'clamp(80px, 10vw, 130px) 32px',
                        textAlign: 'center',
                        boxShadow: '0 25px 70px rgba(0, 0, 0, 0.12)',
                        cursor: 'default'
                    }}
                >
                    {/* Background */}
                    <div
                        style={{
                            position: 'absolute',
                            inset: 0,
                            width: '100%',
                            height: '100%'
                        }}
                    >
                        <Image
                            src="/images/services/munnar-hero-landing.jpg"
                            alt="Canopy Wilderness"
                            fill
                            priority
                            sizes="100vw"
                            style={{
                                objectFit: 'cover',
                                filter: 'brightness(0.68) contrast(1.15)'
                            }}
                        />
                    </div>

                    {/* Radial & Edge Vignette Gradients */}
                    <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, rgba(14, 24, 17, 0.3) 0%, rgba(14, 24, 17, 0.75) 100%)' }} />
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(14, 24, 17, 0.85) 0%, transparent 60%)' }} />

                    {/* Content Layer */}
                    <div style={{ position: 'relative', zIndex: 2, maxWidth: '760px', margin: '0 auto' }}>
                        <div style={{
                            fontSize: '12px',
                            fontWeight: '900',
                            letterSpacing: '2px',
                            color: '#E5A93B',
                            textTransform: 'uppercase',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            background: 'rgba(0, 0, 0, 0.5)',
                            padding: '6px 18px',
                            borderRadius: '999px',
                            border: '1px solid rgba(213, 237, 85, 0.3)',
                            backdropFilter: 'blur(8px)',
                            marginBottom: '18px'
                        }}>
                            <span>★</span> READY FOR THE EXPEDITION?
                        </div>
                        <h2 style={{
                            fontFamily: 'var(--font-heading)',
                            fontSize: 'clamp(32px, 5vw, 54px)',
                            fontWeight: '800',
                            color: '#FFFFFF',
                            letterSpacing: '-0.035em',
                            lineHeight: 1.15,
                            marginBottom: '32px'
                        }}>
                            Reserve your spot and <span className="text-marker-dark-2">join the adventure</span> today
                        </h2>
                        <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap' }}>
                            <button
                                onClick={() => onOpenBooking(defaultPackage)}
                                style={{
                                    background: '#E5A93B',
                                    color: '#121613',
                                    border: 'none',
                                    padding: '16px 48px',
                                    borderRadius: '999px',
                                    fontSize: '15px',
                                    fontWeight: '800',
                                    cursor: 'pointer',
                                    boxShadow: '0 8px 30px rgba(0,0,0,0.3)',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '10px'
                                }}
                            >
                                <span>Instant Reserve Spot →</span>
                            </button>
                            <a
                                href={waLink('Hi Aanandham Team! I want to reserve a spot for the upcoming wilderness camp.')}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-whatsapp-glass"
                            >
                                <WhatsAppIcon size={19} color="#25D366" />
                                <span>WhatsApp Helpdesk</span>
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

// Isolated high-performance Scroll Progress Indicator (0 parent re-renders, 0 layout reflows)
function ScrollProgressBar() {
    const barRef = useRef(null);

    useEffect(() => {
        let ticking = false;
        let cachedTotalHeight = 1;

        const updateHeight = () => {
            cachedTotalHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        };
        updateHeight();

        const onScroll = () => {
            if (!ticking) {
                requestAnimationFrame(() => {
                    if (barRef.current) {
                        const scale = Math.min(1, Math.max(0, window.scrollY / cachedTotalHeight));
                        barRef.current.style.transform = `scaleX(${scale})`;
                    }
                    ticking = false;
                });
                ticking = true;
            }
        };

        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', updateHeight, { passive: true });
        window.addEventListener('orientationchange', updateHeight, { passive: true });

        return () => {
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', updateHeight);
            window.removeEventListener('orientationchange', updateHeight);
        };
    }, []);

    return (
        <div className="scroll-progress-container">
            <div 
                ref={barRef}
                className="scroll-progress-bar" 
                style={{ 
                    transform: 'scaleX(0)', 
                    transformOrigin: '0% 50%',
                    willChange: 'transform' 
                }} 
            />
        </div>
    );
}

export default function HomePage() {
    const router = useRouter();
    const [selectedLightboxImg, setSelectedLightboxImg] = useState(null);
    const [expandedPackageId, setExpandedPackageId] = useState(null);
    const [activeTab, setActiveTab] = useState('All');
    const [activeDayIdx, setActiveDayIdx] = useState(0);
    const [expandedDayIdx, setExpandedDayIdx] = useState(0);
    const [activeWhyIdx, setActiveWhyIdx] = useState(0);
    const [activeFaq, setActiveFaq] = useState(0);
    const [highlightIdx, setHighlightIdx] = useState(0);
    const [testimonialIdx, setTestimonialIdx] = useState(0);
    const [testimonials, setTestimonials] = useState(TESTIMONIALS);

    // Load admin-managed testimonials (server authoritative, localStorage fallback)
    useEffect(() => {
        const saved = loadTestimonialsFromStorage();
        if (Array.isArray(saved) && saved.length > 0) setTestimonials(saved);
        fetch('/api/testimonials', { cache: 'no-store' })
            .then(res => res.json())
            .then(data => {
                if (data && Array.isArray(data.testimonials) && data.testimonials.length > 0) {
                    setTestimonials(data.testimonials);
                }
            })
            .catch(() => {});
    }, []);

    // Live Instagram Dispatches (Dynamic /api/instagram sync with fallback)
    const [instaPosts, setInstaPosts] = useState([
        {
            id: 'post-1',
            title: 'Kolukkumalai Sunrise 4x4',
            subtitle: '7,130 FT Golden Cloud Bed',
            location: 'Kolukkumalai Peak',
            media_url: '/images/high-altitude-4x4-convoy.jpg',
            permalink: 'https://www.instagram.com/aanandham.go/',
            tag: '7,130 FT · KOLUKKUMALAI'
        },
        {
            id: 'post-2',
            title: 'Milky Way Ridge Camping',
            subtitle: 'Zero-Light-Pollution Sky',
            location: 'Suryanelli Basecamp',
            media_url: '/images/stargazing-night-skies.jpg',
            permalink: 'https://www.instagram.com/aanandham.go/',
            tag: 'STARLIT RIDGE'
        },
        {
            id: 'post-3',
            title: 'Live in High-Altitude Ridge Tent',
            subtitle: 'Grassy Ridge Alpine Stay',
            location: 'Suryanelli Valley',
            media_url: '/images/high-altitude-ridge-tent.jpg',
            permalink: 'https://www.instagram.com/aanandham.go/',
            tag: 'RIDGE TENT'
        },
        {
            id: 'post-4',
            title: 'Sunrise Cloud Bed Ridge Trek',
            subtitle: 'Golden Horizon Trail Walk',
            location: 'Phantom Hill, Munnar',
            media_url: '/images/sunrise-cloud-treks.jpg',
            permalink: 'https://www.instagram.com/aanandham.go/',
            tag: 'SUNRISE CLOUD BED'
        },
        {
            id: 'post-5',
            title: 'Munnar Misty Valley & Tea Hills',
            subtitle: 'Cascading Green Slopes',
            location: 'Munnar Hills',
            media_url: '/images/munnar-mist-valley-wide.jpg',
            permalink: 'https://www.instagram.com/aanandham.go/',
            tag: 'TEA HIGHLANDS'
        },
        {
            id: 'post-6',
            title: 'Acoustic Campfire & Live BBQ',
            subtitle: 'Warm Embers & Spiced Tea',
            location: 'Basecamp Circle',
            media_url: '/images/acoustic-campfires-bbq.jpg',
            permalink: 'https://www.instagram.com/aanandham.go/',
            tag: 'CAMPFIRE BBQ'
        }
    ]);

    useEffect(() => {
        fetch('/api/instagram')
            .then(res => res.json())
            .then(data => {
                if (data?.posts && Array.isArray(data.posts) && data.posts.length > 0) {
                    setInstaPosts(data.posts);
                }
            })
            .catch(() => {});
    }, []);
    const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
    const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
    const openBookingModal = (pkg, opts = {}) => {
        if (pkg) setSelectedPackage(pkg);
        setIsBookingModalOpen(true);
    };
    const [selectedPackage, setSelectedPackage] = useState(() => getInitialCamps()[0] || null);
    const { user: currentUser, logout } = useAuth();
    const [campsList, setCampsList] = useState(() => getInitialCamps());
    const [isLoadingCamps, setIsLoadingCamps] = useState(false);

    useEffect(() => {
        const localCamps = getAllCamps();
        if (localCamps && localCamps.length > 0) {
            setCampsList(localCamps);
            setSelectedPackage(prev => prev || localCamps[0]);
        }
        fetch('/api/admin/camps', { cache: 'no-store' })
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data) && data.length > 0) {
                    saveAllCamps(data);
                    setCampsList(data);
                    setSelectedPackage(prev => prev || data[0]);
                }
            })
            .catch(() => {})
            .finally(() => {
                setIsLoadingCamps(false);
                setCampsList(prev => (Array.isArray(prev) && prev.length > 0 ? prev : getAllCamps()));
            });
    }, []);

    // Listen for global booking open trigger from sticky bar / dock
    useEffect(() => {
        const handleGlobalBooking = (e) => {
            e.preventDefault();
            if (e.detail?.camp) {
                setSelectedPackage(e.detail.camp);
                setIsBookingModalOpen(true);
            } else {
                router.push('/camps');
            }
        };
        window.addEventListener('aanandham_open_booking', handleGlobalBooking);
        return () => window.removeEventListener('aanandham_open_booking', handleGlobalBooking);
    }, []);

    const filteredPackages = useMemo(() => {
        if (!campsList || !Array.isArray(campsList)) return [];
        if (activeTab === 'All') return campsList;
        if (activeTab === 'Treks') return campsList.filter(p => p.category?.toLowerCase().includes('trek') || p.title?.toLowerCase().includes('summit') || p.tags?.some(t => t?.toLowerCase().includes('trek')));
        if (activeTab === 'Glamping') return campsList.filter(p => p.category?.toLowerCase().includes('glamp') || p.tags?.some(t => t?.toLowerCase().includes('glamp')) || p.title?.toLowerCase().includes('ridge'));
        if (activeTab === 'Water') return campsList.filter(p => p.category?.toLowerCase().includes('water') || p.category?.toLowerCase().includes('lake') || p.tags?.some(t => t?.toLowerCase().includes('water') || t?.toLowerCase().includes('lake') || t?.toLowerCase().includes('rapids')));
        return campsList;
    }, [activeTab, campsList]);

    // User Wishlist & Share Toasts
    const [wishlist, setWishlist] = useState([]);
    const [toastMessage, setToastMessage] = useState('');

    useEffect(() => {
        try {
            const savedWishlist = JSON.parse(localStorage.getItem('aanandham_user_wishlist') || '[]');
            setWishlist(savedWishlist);
        } catch (e) {}
    }, []);

    const showToast = (msg) => {
        setToastMessage(msg);
        setTimeout(() => setToastMessage(''), 3000);
    };

    const handleToggleWishlist = (campId, campTitle, e) => {
        e?.stopPropagation();
        e?.preventDefault();
        let updated;
        const isLiked = wishlist.includes(campId);
        if (isLiked) {
            updated = wishlist.filter(id => id !== campId);
            showToast(`Removed "${campTitle}" from your wishlist`);
        } else {
            updated = [...wishlist, campId];
            showToast(`❤️ Added "${campTitle}" to saved wishlist!`);
        }
        setWishlist(updated);
        try {
            localStorage.setItem('aanandham_user_wishlist', JSON.stringify(updated));
        } catch (e) {}
    };

    const handleShareCamp = async (pkg, e) => {
        e?.stopPropagation();
        e?.preventDefault();
        const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}/camps/${pkg.id}` : '';
        if (navigator.share) {
            try {
                await navigator.share({
                    title: `${pkg.title} | Aanandham.go`,
                    text: `Check out ${pkg.title} at ${pkg.altitude} in ${pkg.location}!`,
                    url: shareUrl
                });
                return;
            } catch (e) {}
        }
        try {
            await navigator.clipboard.writeText(shareUrl);
            showToast('✓ Link copied to clipboard!');
        } catch (e) {
            window.open(waLink(`Check out this camp: ${pkg.title} - ${shareUrl}`), '_blank');
        }
    };

    // Floating Mouse-Follow Preview Card State for Program Section
    const programContainerRef = useRef(null);
    const [hoveredProgramDay, setHoveredProgramDay] = useState(null);
    const programMouseX = useMotionValue(0);
    const programMouseY = useMotionValue(0);
    const smoothProgramX = useSpring(programMouseX, { stiffness: 420, damping: 30 });
    const smoothProgramY = useSpring(programMouseY, { stiffness: 420, damping: 30 });

    const handleProgramMouseMove = (e) => {
        if (!programContainerRef.current) return;
        const rect = programContainerRef.current.getBoundingClientRect();
        programMouseX.set(e.clientX - rect.left);
        programMouseY.set(e.clientY - rect.top);
    };

    // Mobile Horizontal Slider Scroll Tracker for Packages Preview (RAF Throttled)
    const packagesSliderRef = useRef(null);
    const [activePackageSlideIdx, setActivePackageSlideIdx] = useState(0);
    const activePackageSlideIdxRef = useRef(0);
    const packageSliderRafRef = useRef(null);

    const handlePackageSliderScroll = () => {
        if (packageSliderRafRef.current) return;
        packageSliderRafRef.current = requestAnimationFrame(() => {
            packageSliderRafRef.current = null;
            if (!packagesSliderRef.current) return;
            const scrollLeft = packagesSliderRef.current.scrollLeft;
            const cardEl = packagesSliderRef.current.children[0];
            const cardWidth = cardEl ? cardEl.offsetWidth : 300;
            const cardStep = cardWidth + 18;
            const newIdx = Math.round(scrollLeft / cardStep);
            if (newIdx >= 0 && newIdx < filteredPackages.length && newIdx !== activePackageSlideIdxRef.current) {
                activePackageSlideIdxRef.current = newIdx;
                setActivePackageSlideIdx(newIdx);
            }
        });
    };

    // Mobile Horizontal Slider Scroll Tracker for Kerala Wilderness Grid (RAF Throttled)
    const wildernessSliderRef = useRef(null);
    const [activeWildernessIdx, setActiveWildernessIdx] = useState(0);
    const activeWildernessIdxRef = useRef(0);
    const wildernessSliderRafRef = useRef(null);

    const handleWildernessSliderScroll = () => {
        if (wildernessSliderRafRef.current) return;
        wildernessSliderRafRef.current = requestAnimationFrame(() => {
            wildernessSliderRafRef.current = null;
            if (!wildernessSliderRef.current) return;
            const scrollLeft = wildernessSliderRef.current.scrollLeft;
            const cardEl = wildernessSliderRef.current.children[0];
            const cardWidth = cardEl ? cardEl.offsetWidth : 300;
            const cardStep = cardWidth + 18;
            const newIdx = Math.round(scrollLeft / cardStep);
            if (newIdx >= 0 && newIdx < KERALA_WILDERNESS_GALLERY.length && newIdx !== activeWildernessIdxRef.current) {
                activeWildernessIdxRef.current = newIdx;
                setActiveWildernessIdx(newIdx);
            }
        });
    };

    // Read logged-in user profile from localStorage
    const handleLogout = () => {
        logout?.();
    };

    // Disable background page scrolling when modals are open
    useEffect(() => {
        if (isVideoModalOpen || selectedLightboxImg || isBookingModalOpen) {
            window.__lenis?.stop();
            const originalOverflow = document.body.style.overflow;
            document.body.style.overflow = 'hidden';
            return () => {
                window.__lenis?.start();
                document.body.style.overflow = originalOverflow || '';
            };
        }
    }, [isVideoModalOpen, selectedLightboxImg, isBookingModalOpen]);

    const nextTestimonial = () => setTestimonialIdx((prev) => (prev + 1) % (testimonials.length > 0 ? testimonials.length : TESTIMONIALS.length));
    const prevTestimonial = () => setTestimonialIdx((prev) => {
        const len = testimonials.length > 0 ? testimonials.length : TESTIMONIALS.length;
        return prev === 0 ? len - 1 : prev - 1;
    });
    const nextHighlight = () => setHighlightIdx((prev) => (prev + 1) % OVERVIEW_HIGHLIGHTS.length);
    const prevHighlight = () => setHighlightIdx((prev) => (prev === 0 ? OVERVIEW_HIGHLIGHTS.length - 1 : prev - 1));
    
    const nextWhyPillar = () => setActiveWhyIdx((prev) => (prev + 1) % WHY_AANANDHAM_PILLARS.length);
    const prevWhyPillar = () => setActiveWhyIdx((prev) => (prev === 0 ? WHY_AANANDHAM_PILLARS.length - 1 : prev - 1));

    const handleOpenBooking = (pkg) => {
        setSelectedPackage(pkg);
        setIsBookingModalOpen(true);
    };

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.aanandham.in';
    const schemaData = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'WebSite',
                '@id': `${siteUrl}/#website`,
                'url': siteUrl,
                'name': 'Aanandham.go Wilderness Camps',
                'description': 'Luxury camping, high-altitude ridge dome tents, and 4x4 sunrise expeditions in Munnar, Kerala.',
                'publisher': {
                    '@type': 'Organization',
                    'name': 'Aanandham.go',
                    'url': siteUrl,
                    'logo': `${siteUrl}/logo.png`
                }
            },
            {
                '@type': 'ItemList',
                '@id': `${siteUrl}/#packages`,
                'name': 'Aanandham.go Wilderness Expeditions & Camp Packages',
                'itemListElement': INITIAL_ALL_CAMPS.map((pkg, idx) => ({
                    '@type': 'ListItem',
                    'position': idx + 1,
                    'item': {
                        '@type': 'TouristTrip',
                        'name': pkg.title,
                        'description': pkg.description,
                        'image': pkg.image,
                        'touristType': 'Adventure Travelers, Couples & Families',
                        'offers': {
                            '@type': 'Offer',
                            'price': pkg.price,
                            'priceCurrency': 'INR',
                            'priceValidUntil': '2027-12-31',
                            'availability': 'https://schema.org/InStock',
                            'url': `${siteUrl}/camps/${pkg.id}`
                        },
                        'aggregateRating': {
                            '@type': 'AggregateRating',
                            'ratingValue': (pkg.rating || 4.9).toString(),
                            'reviewCount': (pkg.reviewsCount || 100).toString(),
                            'bestRating': '5',
                            'worstRating': '1'
                        }
                    }
                }))
            },
            {
                '@type': 'FAQPage',
                '@id': `${siteUrl}/#faq`,
                'mainEntity': FAQ_DATA.map(f => ({
                    '@type': 'Question',
                    'name': f.question,
                    'acceptedAnswer': {
                        '@type': 'Answer',
                        'text': f.answer
                    }
                }))
            }
        ]
    };

    return (
        <MotionConfig reducedMotion="never">
            <div style={{ backgroundColor: '#F8F9F5', color: '#121613', minHeight: '100%', position: 'relative' }}>
            
            {/* ── GOOGLE RICH RESULTS STRUCTURED DATA ── */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }}
            />

            {/* ── ACCESSIBILITY: SKIP TO CONTENT LINK ── */}
            <a href="#main-content" className="skip-to-content">
                Skip to main content
            </a>

            {/* ── SCROLL PROGRESS BAR (0 React Re-renders on Scroll) ── */}
            <ScrollProgressBar />

            {/* ── UNIFIED REUSABLE SITE HEADER ── */}
            <SiteHeader 
                activePage="home" 
                currentUser={currentUser} 
                onLogout={handleLogout} 
            />

            <main id="main-content">

            {/* ─────────────────────────────────────────────────────────────
                HERO SECTION (Defensive viewport units & short screen support)
            ───────────────────────────────────────────────────────────── */}
            <section 
                style={{
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    minHeight: '100vh',
                    minHeight: '100dvh',
                    padding: 'clamp(90px, 12dvh, 130px) 24px clamp(40px, 6dvh, 70px)',
                    backgroundImage: 'url("/images/home-hero-landing.png")',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center 38%',
                    backgroundRepeat: 'no-repeat',
                    color: '#FFFFFF',
                    overflow: 'hidden'
                }}
            >
                <div style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'radial-gradient(ellipse at center, rgba(14, 24, 17, 0.22) 0%, rgba(14, 24, 17, 0.72) 100%)'
                }} />

                <motion.div 
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                    style={{ maxWidth: '900px', margin: '0 auto', position: 'relative', zIndex: 2 }}
                >
                    
                    {/* Main Headline in Bricolage Grotesque (Defensive fluid clamp) */}
                    <motion.h1 
                        className="hero-headline"
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.85, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                        style={{
                            fontFamily: 'var(--font-heading)',
                            fontSize: 'clamp(44px, 7.5vw, 92px)',
                            fontWeight: '800',
                            lineHeight: 1.04,
                            letterSpacing: '-0.04em',
                            color: '#FFFFFF',
                            marginBottom: 'clamp(18px, 3dvh, 32px)'
                        }}
                    >
                        <span className="text-hover-marker text-hover-marker-dark" style={{ cursor: 'pointer', display: 'inline-block' }}>
                            <span className="marker-text">
                                Aanandham<span className="brand-accent-go">.go</span>
                            </span>
                        </span>
                        <br />Wilderness Camp
                    </motion.h1>

                    {/* Quick Action Button Cluster */}
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.6, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
                        style={{
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: '14px',
                            marginBottom: 'clamp(24px, 5dvh, 50px)'
                        }}
                    >
                        {/* Primary Explore Stays Button */}
                        <Link
                            href="/camps"
                            className="btn-lime"
                            style={{
                                padding: '14px 34px',
                                fontSize: '15px',
                                textDecoration: 'none',
                                boxShadow: '0 10px 30px rgba(213, 237, 85, 0.3)'
                            }}
                        >
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}><Tent size={16} /> Explore Stays & Camps →</span>
                        </Link>

                        {/* Translucent Learn More Button */}
                        <a
                            href="#overview"
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                textDecoration: 'none',
                                background: 'rgba(0, 0, 0, 0.4)',
                                border: '1px solid rgba(255, 255, 255, 0.4)',
                                color: '#FFFFFF',
                                padding: '13px 30px',
                                borderRadius: '999px',
                                fontWeight: '600',
                                fontSize: '15px',
                                backdropFilter: 'blur(10px)',
                                transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)'
                            }}
                            onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
                            onMouseOut={(e) => e.currentTarget.style.background = 'rgba(0,0,0,0.4)'}
                        >
                            Learn More ↓
                        </a>

                        {/* Live Instagram Handle Pill */}
                        <a
                            href="https://instagram.com/aanandham.go"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hero-instagram-btn"
                        >
                            <InstagramIcon size={16} />
                            <span>@aanandham.go</span>
                        </a>
                    </motion.div>

                    {/* Bottom Counter */}
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.6, delay: 0.4 }}
                        style={{
                            display: 'inline-flex',
                            alignItems: 'baseline',
                            gap: '10px'
                        }}
                    >
                        <span style={{
                            fontFamily: 'var(--font-heading)',
                            fontSize: '28px',
                            fontWeight: '800',
                            color: '#FFFFFF',
                            letterSpacing: '-0.5px'
                        }}>
                            1,500+
                        </span>
                        <span style={{
                            fontSize: '14px',
                            color: 'rgba(255, 255, 255, 0.8)',
                            fontWeight: '500'
                        }}>
                            Happy Campers & Explorers hosted across Western Ghats
                        </span>
                    </motion.div>
                </motion.div>
            </section>

            {/* ── LIVE BASECAMP MARQUEE TICKER ── */}
            <div className="marquee-container" aria-hidden="true" style={{ background: '#0B150E', color: '#FFFFFF' }}>
                <div className="marquee-track">
                    {[
                        { icon: Star, label: '6,500 FT HIGH-ALTITUDE RIDGE', highlight: true },
                        { icon: Sunrise, label: 'KOLUKKUMALAI SUNRISE 4X4 JEEP EXPEDITIONS' },
                        { icon: Flame, label: 'STARLIT CAMPFIRE & LIVE BARBECUE' },
                        { icon: Tent, label: '100% PRIVATE & FEMALE-FRIENDLY PODS', highlight: true },
                        { icon: Footprints, label: 'GUIDED PHANTOM HEAD PEAK TRAILS' },
                        { icon: PersonStanding, label: 'SUNRISE PRANAYAMA & MOUNTAIN YOGA' },
                        { icon: Telescope, label: 'ZERO LIGHT-POLLUTION STARGAZING', highlight: true },
                        { icon: Truck, label: 'VERIFIED OFF-ROAD SAFARI FLEET' },
                        { icon: Star, label: '6,500 FT HIGH-ALTITUDE RIDGE', highlight: true },
                        { icon: Sunrise, label: 'KOLUKKUMALAI SUNRISE 4X4 JEEP EXPEDITIONS' },
                        { icon: Flame, label: 'STARLIT CAMPFIRE & LIVE BARBECUE' },
                        { icon: Tent, label: '100% PRIVATE & FEMALE-FRIENDLY PODS', highlight: true },
                        { icon: Footprints, label: 'GUIDED PHANTOM HEAD PEAK TRAILS' },
                        { icon: PersonStanding, label: 'SUNRISE PRANAYAMA & MOUNTAIN YOGA' },
                        { icon: Telescope, label: 'ZERO LIGHT-POLLUTION STARGAZING', highlight: true },
                        { icon: Truck, label: 'VERIFIED OFF-ROAD SAFARI FLEET' }
                    ].map((item, idx) => (
                        <div key={idx} className="marquee-item">
                            <item.icon size={16} strokeWidth={2.4} />
                            <span className={item.highlight ? 'highlight' : ''}>{item.label}</span>
                            <span style={{ opacity: 0.3 }}>·</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* ─────────────────────────────────────────────────────────────
                1. OVERVIEW SECTION (Ref Screenshot 3 Batch 2 - media_1786655246018.png)
            ───────────────────────────────────────────────────────────── */}
            <motion.section 
                id="overview" 
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "0px 0px -40px 0px" }}
                variants={staggerContainer}
                style={{ position: 'relative', padding: 'clamp(64px, 7vw, 92px) clamp(20px, 4vw, 48px) clamp(50px, 5vw, 68px)', background: '#F8F9F5' }}
            >
                <div style={CONTAINER}>
                    <div className="overview-3col-grid">
                        
                        {/* Left Column */}
                        <motion.div 
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.15 }}
                            variants={fadeInLeft} 
                            className="reveal-fade-left"
                            style={{ width: '100%' }}
                        >
                            <div className="star-badge">
                                <span className="star-icon">★</span> OVERVIEW
                            </div>
                            <h2 style={{
                                fontFamily: 'var(--font-heading)',
                                fontSize: 'clamp(28px, 4vw, 46px)',
                                fontWeight: '800',
                                color: '#121613',
                                letterSpacing: '-0.035em',
                                lineHeight: 1.2,
                                marginBottom: '20px'
                            }}>
                                Spend a week living in a <br />
                                <span className="text-marker-2">trekker's paradise</span> — <span style={{ color: '#8E9B92', fontWeight: '700' }}>Kerala</span>
                            </h2>

                            {/* 3 Checkmark Pills */}
                            <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', marginBottom: '24px' }}>
                                <span style={{ fontSize: '13px', fontWeight: '700', color: '#121613', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                    <Check size={13} color="#121613" /> Misty Peaks
                                </span>
                                <span style={{ fontSize: '13px', fontWeight: '700', color: '#121613', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                    <Check size={13} color="#121613" /> Cloud Beds
                                </span>
                                <span style={{ fontSize: '13px', fontWeight: '700', color: '#121613', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                    <Check size={13} color="#121613" /> Campfire Culture
                                </span>
                            </div>

                            <p style={{ fontSize: '15px', color: '#59655D', lineHeight: 1.7, marginBottom: '32px' }}>
                                Western Ghats has drawn nature explorers for decades: a legendary destination with trails for every level. Trek every day, explore the cloud valleys, and connect with people from all around the world. This is the kind of trip that stays with you long after you leave.
                            </p>

                            <Link
                                href="/camps"
                                className="action-arrow-btn"
                                style={{ textDecoration: 'none' }}
                            >
                                <span>Explore Camps</span>
                                <div className="btn-arrow-circle">
                                    →
                                </div>
                            </Link>
                        </motion.div>

                        {/* Center Highlight Image */}
                        <motion.div 
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.15 }}
                            variants={cardReveal}
                            className="card-img-zoom reveal-zoom"
                            style={{ 
                                position: 'relative', 
                                height: 'clamp(360px, 48dvh, 500px)', 
                                width: '100%',
                                borderRadius: '32px', 
                                overflow: 'hidden', 
                                boxShadow: '0 20px 45px rgba(0, 0, 0, 0.08)' 
                            }}
                        >
                            <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
                                <AnimatePresence initial={false}>
                                    <motion.img
                                        key={highlightIdx}
                                        src={OVERVIEW_HIGHLIGHTS[highlightIdx].img}
                                        alt={OVERVIEW_HIGHLIGHTS[highlightIdx].title}
                                        width="600"
                                        height="500"
                                        decoding="async"
                                        initial={{ opacity: 0, scale: 1.04, filter: 'blur(4px)' }}
                                        animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                                        exit={{ opacity: 0, scale: 0.98, filter: 'blur(2px)' }}
                                        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                                        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: OVERVIEW_HIGHLIGHTS[highlightIdx]?.objectPosition || 'center' }}
                                    />
                                </AnimatePresence>
                            </div>
                            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(14, 24, 17, 0.9) 0%, transparent 60%)', pointerEvents: 'none' }} />
                            
                            <div style={{ position: 'absolute', top: '20px', left: '20px', right: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ background: 'rgba(0,0,0,0.5)', color: '#FFFFFF', fontSize: '12px', fontWeight: '600', padding: '6px 14px', borderRadius: '999px', backdropFilter: 'blur(8px)' }}>
                                    trip highlights
                                </span>
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    <button 
                                        onClick={prevHighlight} 
                                        aria-label="Previous trip highlight"
                                        style={{ width: '44px', height: '44px', minWidth: '44px', minHeight: '44px', borderRadius: '50%', background: 'rgba(255,255,255,0.92)', border: 'none', color: '#121613', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}
                                    >
                                        <ChevronLeft size={13} />
                                    </button>
                                    <button 
                                        onClick={nextHighlight} 
                                        aria-label="Next highlight"
                                        style={{ width: '44px', height: '44px', minWidth: '44px', minHeight: '44px', borderRadius: '50%', background: 'rgba(255,255,255,0.92)', border: 'none', color: '#121613', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}
                                    >
                                        <ChevronRight size={13} />
                                    </button>
                                </div>
                            </div>

                            <div style={{ position: 'absolute', bottom: '28px', left: '28px', right: '28px' }}>
                                <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '24px', fontWeight: '800', color: '#FFFFFF', marginBottom: '6px' }}>
                                    {OVERVIEW_HIGHLIGHTS[highlightIdx].title}
                                </h3>
                                <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.8)', margin: 0 }}>
                                    {OVERVIEW_HIGHLIGHTS[highlightIdx].sub}
                                </p>
                            </div>
                        </motion.div>

                        {/* Right Column: Metadata + Quote Card */}
                        <motion.div 
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.15 }}
                            variants={fadeInRight} 
                            className="reveal-fade-right"
                            style={{ display: 'flex', flexDirection: 'column', gap: '24px', width: '100%' }}
                        >
                            
                            {/* Metadata list */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', paddingBottom: '10px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(18,22,19,0.08)', paddingBottom: '12px', fontSize: '14px' }}>
                                    <span style={{ color: '#8E9B92', fontWeight: '600' }}>Location</span>
                                    <span style={{ color: '#121613', fontWeight: '800' }}>Suryanelli, Munnar</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(18,22,19,0.08)', paddingBottom: '12px', fontSize: '14px' }}>
                                    <span style={{ color: '#8E9B92', fontWeight: '600' }}>Season</span>
                                    <span style={{ color: '#121613', fontWeight: '800' }}>Year-Round</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                                    <span style={{ color: '#8E9B92', fontWeight: '600' }}>For Whom</span>
                                    <span style={{ color: '#121613', fontWeight: '800' }}>Couples, Families & Squads</span>
                                </div>
                            </div>

                            {/* Our Story Card */}
                            <div className="hover-lift" style={{ background: '#FFFFFF', border: '1px solid rgba(18, 22, 19, 0.08)', borderRadius: '28px', padding: '28px', boxShadow: '0 8px 30px rgba(0,0,0,0.03)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
                                    <div style={{ fontSize: '11px', fontWeight: '800', color: '#166534', textTransform: 'uppercase', letterSpacing: '1.2px' }}>
                                        Our Story · It Started with a Feeling
                                    </div>
                                    <span style={{ fontSize: '10.5px', fontWeight: '800', color: '#E5A93B', background: 'rgba(229, 169, 59, 0.12)', padding: '3px 8px', borderRadius: '6px', letterSpacing: '0.5px' }}>
                                        EST. IN THE WESTERN GHATS
                                    </span>
                                </div>
                                <p style={{ fontSize: '15.5px', color: '#121613', lineHeight: 1.6, marginBottom: '14px', fontWeight: '800', fontFamily: 'var(--font-heading)' }}>
                                    “We were engineering students asking ourselves: Is life really meant to be just about classes, deadlines, and waiting for the next break?”
                                </p>
                                <p style={{ fontSize: '13px', color: '#59655D', lineHeight: 1.65, marginBottom: '16px', borderLeft: '2px solid #E5A93B', paddingLeft: '12px' }}>
                                    We took to the road to wake up surrounded by mountains, meet strangers, and feel truly alive. We discovered that happiness became easier to find when we were together — laughing by campfires and sharing stories we’d never planned. That is why we built <strong>Aanandham.go</strong>: a community where strangers become friends and happiness comes naturally.
                                </p>
                                <div style={{ fontSize: '12.5px', fontWeight: '800', color: '#166534', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <span>“Go somewhere. Meet someone. Feel something. Go with Aanandham.”</span>
                                </div>
                                <Link href="/about" className="action-arrow-btn" style={{ width: '100%', justifyContent: 'space-between', textDecoration: 'none' }}>
                                    <span>Read Our Full Story</span>
                                    <div className="btn-arrow-circle">
                                        →
                                    </div>
                                </Link>
                            </div>
                        </motion.div>

                    </div>
                </div>
            </motion.section>

            {/* ─────────────────────────────────────────────────────────────
                2. WHY AANANDHAM.GO SECTION (Flagship Value & Trust Pillars)
            ───────────────────────────────────────────────────────────── */}
            <motion.section 
                id="why-aanandham" 
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.1 }}
                variants={sectionReveal}
                style={{ position: 'relative', padding: 'clamp(50px, 5vw, 68px) clamp(20px, 4vw, 48px) clamp(70px, 7vw, 96px)', background: '#F8F9F5' }}
            >
                <div style={CONTAINER}>
                    <div className="why-aanandham-grid">
                        
                        {/* Interactive Cinematic Showcase Card (Desktop: Left, Mobile: Below Header/Tabs) */}
                        <motion.div 
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.15 }}
                            variants={fadeInLeft}
                            className="why-showcase-col reveal-fade-left"
                        >
                            <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
                                <AnimatePresence initial={false}>
                                    <motion.img
                                        key={activeWhyIdx}
                                        src={WHY_AANANDHAM_PILLARS[activeWhyIdx].image}
                                        alt={WHY_AANANDHAM_PILLARS[activeWhyIdx].title}
                                        width="800"
                                        height="590"
                                        decoding="async"
                                        initial={{ opacity: 0, scale: 1.04, filter: 'blur(4px)' }}
                                        animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                                        exit={{ opacity: 0, scale: 0.98, filter: 'blur(2px)' }}
                                        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                                        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                                    />
                                </AnimatePresence>
                            </div>

                            {/* Subtle Cinematic Gradient Overlay */}
                            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(14, 24, 17, 0.88) 0%, rgba(14, 24, 17, 0.15) 50%, rgba(14, 24, 17, 0.35) 100%)', pointerEvents: 'none' }} />

                            {/* Top Left Pillar Badge (Single clean badge, removed repeated top-right pill) */}
                            <div style={{
                                position: 'absolute',
                                top: 'clamp(14px, 2.5vw, 22px)',
                                left: 'clamp(14px, 2.5vw, 22px)',
                                background: 'rgba(0, 0, 0, 0.65)',
                                color: '#E5A93B',
                                fontSize: '12px',
                                fontWeight: '800',
                                padding: '6px 16px',
                                borderRadius: '999px',
                                backdropFilter: 'blur(10px)',
                                border: '1px solid rgba(229, 169, 59, 0.35)',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px'
                            }}>
                                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#E5A93B' }}></span>
                                <span>{WHY_AANANDHAM_PILLARS[activeWhyIdx].badge}</span>
                            </div>

                            {/* Minimized Bottom Content Card — Clean title & controls so photography breathes */}
                            <div className="why-showcase-content" style={{ position: 'absolute', bottom: '22px', left: '22px', right: '22px' }}>
                                <div style={{ fontSize: '11px', color: '#E5A93B', fontWeight: '800', letterSpacing: '1.2px', textTransform: 'uppercase', marginBottom: '4px' }}>
                                    {WHY_AANANDHAM_PILLARS[activeWhyIdx].tagline}
                                </div>
                                <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(19px, 2.4vw, 24px)', fontWeight: '800', color: '#FFFFFF', margin: '0 0 12px', lineHeight: 1.25 }}>
                                    {WHY_AANANDHAM_PILLARS[activeWhyIdx].title}
                                </h3>

                                {/* Carousel Controls & Indicator */}
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '12px', borderTop: '1px solid rgba(255, 255, 255, 0.18)' }}>
                                    <div style={{ display: 'flex', gap: '6px' }}>
                                        {WHY_AANANDHAM_PILLARS.map((_, idx) => (
                                            <button
                                                key={idx}
                                                onClick={() => setActiveWhyIdx(idx)}
                                                aria-label={`Go to pillar slide ${idx + 1}`}
                                                style={{
                                                    width: activeWhyIdx === idx ? '24px' : '8px',
                                                    height: '8px',
                                                    borderRadius: '999px',
                                                    background: activeWhyIdx === idx ? '#E5A93B' : 'rgba(255,255,255,0.3)',
                                                    border: 'none',
                                                    cursor: 'pointer',
                                                    transition: 'all 0.25s ease'
                                                }}
                                            >
                                                <span className="sr-only">Go to pillar slide {idx + 1}</span>
                                            </button>
                                        ))}
                                    </div>

                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        <button 
                                            onClick={prevWhyPillar} 
                                            aria-label="Previous reason"
                                            style={{ width: '38px', height: '38px', minWidth: '38px', minHeight: '38px', borderRadius: '50%', background: 'rgba(255,255,255,0.92)', border: 'none', color: '#121613', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}
                                        >
                                            <ChevronLeft size={12} />
                                        </button>
                                        <button 
                                            onClick={nextWhyPillar} 
                                            aria-label="Next reason"
                                            style={{ width: '38px', height: '38px', minWidth: '38px', minHeight: '38px', borderRadius: '50%', background: 'rgba(255,255,255,0.92)', border: 'none', color: '#121613', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}
                                        >
                                            <ChevronRight size={12} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* Content & Interactive Feature Pillars (Desktop: Right, Mobile: Top) */}
                        <motion.div 
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.15 }}
                            variants={fadeInRight} 
                            className="why-content-col reveal-fade-right"
                        >
                            <div className="star-badge">
                                <span className="star-icon">★</span> WHY AANANDHAM.GO
                            </div>
                            <h2 style={{
                                fontFamily: 'var(--font-heading)',
                                fontSize: 'clamp(28px, 4.2vw, 48px)',
                                fontWeight: '800',
                                color: '#121613',
                                letterSpacing: '-0.035em',
                                lineHeight: 1.15,
                                marginBottom: '16px'
                            }}>
                                The <span className="text-highlight-gold">gold standard</span> in <span style={{ color: '#59655D' }}>Kerala wilderness glamping</span>
                            </h2>

                            <p style={{ fontSize: '15px', color: '#59655D', lineHeight: 1.7, marginBottom: '22px' }}>
                                We believe nature should be experienced with <span className="text-highlight-subtle">absolute safety</span>, deep local knowledge, and zero compromise on comfort. From <span className="text-highlight-subtle">7,900 FT cloud ridges</span> to <span className="text-highlight-subtle">private en-suite washrooms</span>, here is why 1,500+ adventurers trust <span className="text-hover-marker" style={{ cursor: 'pointer' }}><span className="marker-text">Aanandham.go</span></span>.
                            </p>

                            {/* 4 Interactive Expedition Tag Note Cards (2x2 Grid on Desktop / Smooth Swipe Track on Mobile) */}
                            <h3 style={{
                                fontFamily: 'var(--font-heading)',
                                fontSize: 'clamp(20px, 2.5vw, 26px)',
                                fontWeight: '800',
                                color: '#121613',
                                letterSpacing: '-0.02em',
                                lineHeight: 1.3,
                                marginBottom: '20px'
                            }}>
                                Four Reasons Adventurers Trust Their Wilderness Stay
                            </h3>
                            <div className="why-desktop-pillars" style={{ 
                                display: 'grid', 
                                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', 
                                gap: '16px', 
                                marginBottom: '28px',
                                paddingTop: '6px'
                            }}>
                                {WHY_AANANDHAM_PILLARS.map((pillar, idx) => {
                                    const isSelected = activeWhyIdx === idx;
                                    return (
                                        <motion.div
                                            key={pillar.id}
                                            onClick={() => setActiveWhyIdx(idx)}
                                            whileHover={{ 
                                                y: -6, 
                                                rotate: 0,
                                                scale: 1.02,
                                                boxShadow: isSelected 
                                                    ? '0 20px 40px rgba(229, 169, 59, 0.25), 0 4px 12px rgba(0,0,0,0.08)' 
                                                    : '0 16px 36px rgba(0,0,0,0.12)' 
                                            }}
                                            whileTap={{ scale: 0.98 }}
                                            transition={{ type: 'spring', stiffness: 450, damping: 22 }}
                                            style={{
                                                position: 'relative',
                                                background: isSelected ? '#FFFFFF' : '#FAFAF7',
                                                border: isSelected 
                                                    ? '2px solid #E5A93B' 
                                                    : '1.5px solid rgba(18, 22, 19, 0.18)',
                                                borderRadius: '16px',
                                                padding: '22px 20px 18px 20px',
                                                cursor: 'pointer',
                                                transform: 'none',
                                                transition: 'border-color 0.25s ease, background 0.25s ease, box-shadow 0.25s ease',
                                                boxShadow: isSelected 
                                                    ? '0 14px 34px rgba(229, 169, 59, 0.22), 0 4px 12px rgba(0,0,0,0.06)' 
                                                    : '0 4px 14px rgba(0,0,0,0.04)',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                minHeight: '175px'
                                            }}
                                        >
                                            {/* Brass Metal Eyelet Ring at Top Left */}
                                            <div style={{
                                                position: 'absolute',
                                                top: '12px',
                                                left: '14px',
                                                width: '12px',
                                                height: '12px',
                                                borderRadius: '50%',
                                                background: 'radial-gradient(circle at 35% 35%, #FDE047 0%, #D97706 70%, #78350F 100%)',
                                                boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.6), 0 1px 3px rgba(0,0,0,0.3)',
                                                border: '1px solid #92400E',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center'
                                            }}>
                                                <div style={{
                                                    width: '4px',
                                                    height: '4px',
                                                    borderRadius: '50%',
                                                    background: '#0B150E'
                                                }} />
                                            </div>

                                            {/* Top Row: Serial Tag + Seal Stamp Badge */}
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', paddingLeft: '14px' }}>
                                                <span style={{
                                                    fontSize: '10px',
                                                    fontWeight: '900',
                                                    letterSpacing: '1px',
                                                    color: isSelected ? '#E5A93B' : '#2D3748',
                                                    textTransform: 'uppercase',
                                                    fontFamily: 'monospace'
                                                }}>
                                                    {pillar.serial}
                                                </span>

                                                <span style={{
                                                    fontSize: '9px',
                                                    fontWeight: '900',
                                                    letterSpacing: '0.8px',
                                                    textTransform: 'uppercase',
                                                    padding: '3px 8px',
                                                    borderRadius: '4px',
                                                    background: isSelected ? 'rgba(229, 169, 59, 0.2)' : 'rgba(0, 0, 0, 0.08)',
                                                    color: isSelected ? '#92400E' : '#1A202C',
                                                    border: `1px solid ${isSelected ? 'rgba(229, 169, 59, 0.5)' : 'rgba(0,0,0,0.12)'}`
                                                }}>
                                                    ✓ {pillar.seal}
                                                </span>
                                            </div>

                                            {/* Main Content: Icon + Title */}
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                                                <div style={{
                                                    width: '38px',
                                                    height: '38px',
                                                    borderRadius: '10px',
                                                    background: isSelected ? 'rgba(229, 169, 59, 0.22)' : 'rgba(0, 0, 0, 0.08)',
                                                    color: isSelected ? '#92400E' : '#121613',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    fontSize: '18px',
                                                    flexShrink: 0,
                                                    transition: 'background 0.25s ease, color 0.25s ease'
                                                }}>
                                                    <pillar.statIcon size={18} strokeWidth={2.4} />
                                                </div>
                                                <h4 style={{
                                                    fontFamily: 'var(--font-heading)',
                                                    fontSize: '15.5px',
                                                    fontWeight: '800',
                                                    color: '#0F172A',
                                                    margin: 0,
                                                    lineHeight: 1.25,
                                                    letterSpacing: '-0.02em'
                                                }}>
                                                    {pillar.fullTitle || pillar.title}
                                                </h4>
                                            </div>

                                            {/* High-Contrast Tagline Pill */}
                                            <div style={{
                                                fontSize: '11.5px',
                                                fontWeight: '800',
                                                color: isSelected ? '#121613' : '#1E293B',
                                                background: isSelected ? 'rgba(229, 169, 59, 0.22)' : 'rgba(0, 0, 0, 0.06)',
                                                padding: '4px 10px',
                                                borderRadius: '6px',
                                                marginTop: 'auto',
                                                width: 'fit-content',
                                                border: isSelected ? '1px solid rgba(229, 169, 59, 0.45)' : '1px solid rgba(0,0,0,0.06)'
                                            }}>
                                                ✦ {pillar.tagline}
                                            </div>
                                        </motion.div>
                                    );
                                })}
                            </div>

                            {/* Certified Trust Badges */}
                            <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', paddingTop: '16px', borderTop: '1px solid rgba(18, 22, 19, 0.08)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', color: '#121613', fontWeight: '700' }}>
                                    <span style={{ color: '#E5A93B', display: 'inline-flex' }}><ShieldCheck size={16} /></span>
                                    <span>Kerala Forest Eco-Permits</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', color: '#121613', fontWeight: '700' }}>
                                    <span style={{ color: '#E5A93B', display: 'inline-flex' }}><Star size={16} fill="#E5A93B" /></span>
                                    <span>4.98 / 5.0 Rating</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', color: '#121613', fontWeight: '700' }}>
                                    <span style={{ color: '#E5A93B', display: 'inline-flex' }}><Truck size={16} /></span>
                                    <span>4x4 Jeep Convoy</span>
                                </div>
                            </div>
                        </motion.div>

                    </div>
                </div>
            </motion.section>

            {/* ─────────────────────────────────────────────────────────────
                3. PACKAGES PREVIEW (Liquid-Glide Sliding Tabs)
            ───────────────────────────────────────────────────────────── */}
            <motion.section 
                id="packages" 
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.1 }}
                variants={sectionReveal}
                className="packages-section-container"
            >
                <div style={CONTAINER}>
                    <div className="packages-section-header">
                        <div>
                            <div className="star-badge">
                                <span className="star-icon">★</span> PACKAGES PREVIEW
                            </div>
                            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: '800', color: '#121613', letterSpacing: '-0.035em', margin: '0 0 6px' }}>
                                <span className="text-marker-2">Handcrafted</span> Wilderness Packages
                            </h2>
                            <p style={{ fontSize: '13.5px', color: '#59655D', margin: 0 }}>
                                Explore full campsite itineraries, photos & verified reviews or instant book your weekend spot.
                            </p>
                        </div>

                        {/* Smooth Liquid-Glide Animated Filter Pills + View All Link */}
                        <div className="packages-filter-row">
                            <LayoutGroup id="packagesFilterTabsGroup">
                                <div className="packages-filter-scroll">
                                    {['All', 'Treks', 'Glamping', 'Water'].map(tab => {
                                        const isSelected = activeTab === tab;
                                        const label = tab === 'All' ? 'All Expeditions' : tab === 'Treks' ? 'Summit Treks' : tab === 'Glamping' ? 'Ridge Glamp' : 'Rapids & Lakes';
                                        return (
                                            <button 
                                                key={tab} 
                                                onClick={() => setActiveTab(tab)} 
                                                style={{ 
                                                    position: 'relative',
                                                    border: 'none', 
                                                    background: 'transparent',
                                                    color: isSelected ? '#FFFFFF' : '#59655D', 
                                                    fontWeight: '800', 
                                                    fontSize: '13px', 
                                                    padding: '9px 20px', 
                                                    borderRadius: '999px', 
                                                    cursor: 'pointer',
                                                    zIndex: 2,
                                                    transition: 'color 0.22s ease',
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    flexShrink: 0,
                                                    whiteSpace: 'nowrap'
                                                }}
                                            >
                                                {isSelected && (
                                                    <motion.div
                                                        layoutId="activeFilterPill"
                                                        transition={{ type: 'spring', stiffness: 420, damping: 32, mass: 0.6 }}
                                                        style={{
                                                            position: 'absolute',
                                                            inset: 0,
                                                            background: '#121613',
                                                            borderRadius: '999px',
                                                            zIndex: -1,
                                                            boxShadow: '0 4px 14px rgba(0, 0, 0, 0.18)'
                                                        }}
                                                    />
                                                )}
                                                <span>{label}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </LayoutGroup>

                            <Link
                                href="/camps"
                                style={{
                                    padding: '9px 18px',
                                    borderRadius: '999px',
                                    background: '#F1F3EC',
                                    border: '1px solid rgba(18,22,19,0.1)',
                                    color: '#121613',
                                    fontSize: '12.5px',
                                    fontWeight: '800',
                                    textDecoration: 'none',
                                    whiteSpace: 'nowrap'
                                }}
                            >
                                All Camps →
                            </Link>
                        </div>
                    </div>

                    <div 
                        ref={packagesSliderRef}
                        onScroll={handlePackageSliderScroll}
                        className="packages-cards-grid"
                    >
                        {isLoadingCamps && campsList.length === 0 ? (
                            <div style={{ gridColumn: '1 / -1', width: '100%', padding: '10px 0 30px' }}>
                                <SkeletonCampGrid count={3} />
                            </div>
                        ) : (
                            <AnimatePresence mode="popLayout">
                                {filteredPackages.map((pkg, idx) => {
                                const isLiked = wishlist.includes(pkg.id);
                                const isAanandhamStays = (pkg.region === 'Himachal') ||
                                    String(pkg.location || '').toLowerCase().includes('himachal') ||
                                    String(pkg.location || '').toLowerCase().includes('kasol') ||
                                    String(pkg.location || '').toLowerCase().includes('kalga') ||
                                    String(pkg.title || '').toLowerCase().includes('nest') ||
                                    String(pkg.title || '').toLowerCase().includes('teddy') ||
                                    pkg.id === 'cmu7f7c7q0001jf2bn12igi66' ||
                                    pkg.id === 'the-nest-kalga' ||
                                    pkg.id === 'teddys';
                                return (
                                    <motion.div 
                                        key={pkg.id} 
                                        initial={{ opacity: 0, y: 14, scale: 0.98 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: -10, scale: 0.98 }}
                                        transition={{ duration: 0.26, delay: idx * 0.04, ease: [0.22, 1, 0.36, 1] }}
                                        className="hover-lift card-img-zoom" 
                                        role="button"
                                        tabIndex={0}
                                        onClick={() => router.push(`/camps/${pkg.id}`)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' || e.key === ' ') {
                                                e.preventDefault();
                                                router.push(`/camps/${pkg.id}`);
                                            }
                                        }}
                                        style={{
                                            borderRadius: '26px',
                                            background: '#FFFFFF',
                                            border: '1px solid rgba(18, 22, 19, 0.08)',
                                            overflow: 'hidden',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            boxShadow: '0 6px 24px rgba(0,0,0,0.03)',
                                            transition: 'box-shadow 0.25s ease, transform 0.25s ease',
                                            position: 'relative',
                                            cursor: 'pointer',
                                            textAlign: 'left'
                                        }}
                                    >
                                        {/* Image Container with Badges & Action Buttons */}
                                        <div className="package-card-img" style={{ position: 'relative', height: '240px', overflow: 'hidden', background: '#0D1A10' }}>
                                            {pkg.image ? (
                                                <AssetImage 
                                                    src={pkg.image} 
                                                    alt={pkg.title} 
                                                    fill
                                                    sizes="(max-width: 768px) 100vw, 33vw"
                                                />
                                            ) : (
                                                <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 40%, #162419 0%, #0A130C 100%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                                    <Mountain size={40} color="#D5ED55" strokeWidth={1.5} style={{ opacity: 0.85 }} />
                                                    <span style={{ fontSize: '11px', fontWeight: '800', color: '#D5ED55', letterSpacing: '0.5px', textTransform: 'uppercase' }}>8,000 FT Alpine Sanctuary</span>
                                                    <span style={{ fontSize: '10px', color: '#6B8A72', fontWeight: '600' }}>Live Photos Being Verified</span>
                                                </div>
                                            )}
                                            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(14,24,17,0.72) 0%, rgba(0,0,0,0.12) 45%, rgba(0,0,0,0.42) 100%)', pointerEvents: 'none', zIndex: 2 }} />
                                            
                                            {/* Unified Top Header Bar: Badges Left, Actions Right (Zero Overlap) */}
                                            <div style={{ 
                                                position: 'absolute', 
                                                top: '12px', 
                                                left: '12px', 
                                                right: '12px', 
                                                display: 'flex', 
                                                justifyContent: 'space-between', 
                                                alignItems: 'flex-start', 
                                                gap: '8px', 
                                                zIndex: 3, 
                                                pointerEvents: 'none' 
                                            }}>
                                                {/* Left Badges */}
                                                <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', maxWidth: 'calc(100% - 84px)', pointerEvents: 'auto' }}>
                                                    {pkg.tag && (
                                                        <span style={{ 
                                                            background: '#E5A93B', 
                                                            color: '#121613', 
                                                            fontSize: '10.5px', 
                                                            fontWeight: '800', 
                                                            padding: '4px 9px', 
                                                            borderRadius: '999px', 
                                                            letterSpacing: '0.2px',
                                                            boxShadow: '0 2px 8px rgba(0,0,0,0.18)',
                                                            whiteSpace: 'nowrap'
                                                        }}>
                                                            {pkg.tag}
                                                        </span>
                                                    )}
                                                    {pkg.altitude && (
                                                        <span style={{ 
                                                            background: 'rgba(0,0,0,0.65)', 
                                                            color: '#FFF', 
                                                            fontSize: '10.5px', 
                                                            fontWeight: '700', 
                                                            padding: '4px 8px', 
                                                            borderRadius: '999px', 
                                                            backdropFilter: 'blur(8px)',
                                                            whiteSpace: 'nowrap'
                                                        }}>
                                                            {pkg.altitude}
                                                        </span>
                                                    )}
                                                </div>

                                                {/* Right Actions: Wishlist ❤️ + Share 🔗 */}
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0, pointerEvents: 'auto' }}>
                                                    <button
                                                        onClick={(e) => handleToggleWishlist(pkg.id, pkg.title, e)}
                                                        aria-label={isLiked ? 'Remove from wishlist' : 'Save to wishlist'}
                                                        style={{
                                                            width: '34px',
                                                            height: '34px',
                                                            borderRadius: '50%',
                                                            background: isLiked ? '#EF4444' : 'rgba(0, 0, 0, 0.55)',
                                                            border: '1px solid rgba(255, 255, 255, 0.25)',
                                                            color: '#FFFFFF',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            cursor: 'pointer',
                                                            backdropFilter: 'blur(6px)',
                                                            boxShadow: '0 2px 10px rgba(0,0,0,0.25)',
                                                            transition: 'transform 0.15s ease'
                                                        }}
                                                    >
                                                        {isLiked ? <Heart size={15} fill="#FFFFFF" /> : <Heart size={15} strokeWidth={2.2} />}
                                                    </button>

                                                    <button
                                                        onClick={(e) => handleShareCamp(pkg, e)}
                                                        aria-label="Share camp"
                                                        style={{
                                                            width: '34px',
                                                            height: '34px',
                                                            borderRadius: '50%',
                                                            background: 'rgba(0, 0, 0, 0.55)',
                                                            border: '1px solid rgba(255, 255, 255, 0.25)',
                                                            color: '#FFFFFF',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            cursor: 'pointer',
                                                            backdropFilter: 'blur(6px)',
                                                            boxShadow: '0 2px 10px rgba(0,0,0,0.25)',
                                                            transition: 'transform 0.15s ease'
                                                        }}
                                                    >
                                                        <Link2 size={15} strokeWidth={2.2} />
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Unified Bottom Info Bar: Location Left, Rating Right */}
                                            <div style={{ 
                                                position: 'absolute', 
                                                bottom: '10px', 
                                                left: '12px', 
                                                right: '12px', 
                                                display: 'flex', 
                                                justifyContent: 'space-between', 
                                                alignItems: 'center', 
                                                gap: '8px', 
                                                zIndex: 3, 
                                                pointerEvents: 'none' 
                                            }}>
                                                <span style={{ 
                                                    color: '#FFFFFF', 
                                                    fontSize: '11px', 
                                                    fontWeight: '700', 
                                                    display: 'inline-flex', 
                                                    alignItems: 'center', 
                                                    gap: '4px',
                                                    textShadow: '0 1px 3px rgba(0,0,0,0.6)'
                                                }}>
                                                    <MapPin size={12} strokeWidth={2.5} />
                                                    <span>{pkg.location?.split(',')[0] || pkg.region}</span>
                                                </span>

                                                <div style={{ 
                                                    background: 'rgba(255,255,255,0.95)', 
                                                    color: '#121613', 
                                                    fontSize: '11px', 
                                                    fontWeight: '800', 
                                                    padding: '3px 8px', 
                                                    borderRadius: '999px', 
                                                    boxShadow: '0 2px 8px rgba(0,0,0,0.18)',
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '4px',
                                                    flexShrink: 0
                                                }}>
                                                    <Star size={12} fill="#E5A93B" color="#E5A93B" />
                                                    <span>{pkg.rating}</span>
                                                    <span style={{ opacity: 0.65, fontWeight: '600', fontSize: '10px' }}>({pkg.reviewsCount || 342})</span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Card Content — Booking-Focused Details */}
                                        <div className="package-card-body">
                                            {/* Live Availability & Duration Status */}
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '6px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                                                    <span style={{ 
                                                        display: 'inline-flex', 
                                                        alignItems: 'center', 
                                                        gap: '5px', 
                                                        fontSize: '11px', 
                                                        fontWeight: '800', 
                                                        color: '#166534', 
                                                        background: '#DCFCE7', 
                                                        padding: '3px 9px', 
                                                        borderRadius: '999px' 
                                                    }}>
                                                        <span className="live-available-dot" />
                                                        <span>Live Available</span>
                                                    </span>
                                                    {isAanandhamStays ? (
                                                        <span style={{
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            gap: '4.5px',
                                                            background: 'linear-gradient(135deg, #0B1A0E 0%, #121E15 100%)',
                                                            color: '#D5ED55',
                                                            fontSize: '10px',
                                                            fontWeight: '900',
                                                            padding: '3px 9px',
                                                            borderRadius: '999px',
                                                            border: '1px solid rgba(213,237,85,0.35)',
                                                            letterSpacing: '0.2px',
                                                            boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
                                                        }}>
                                                            <span style={{
                                                                width: '12px',
                                                                height: '12px',
                                                                borderRadius: '50%',
                                                                background: '#D5ED55',
                                                                display: 'inline-flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                flexShrink: 0
                                                            }}>
                                                                <Check size={8} color="#121613" strokeWidth={3.5} />
                                                            </span>
                                                            by Aanandham.Stays
                                                        </span>
                                                    ) : (
                                                        <span style={{
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            gap: '4.5px',
                                                            background: '#121613',
                                                            color: '#D5ED55',
                                                            fontSize: '10px',
                                                            fontWeight: '900',
                                                            padding: '3px 9px',
                                                            borderRadius: '999px',
                                                            border: '1px solid rgba(213,237,85,0.25)',
                                                            letterSpacing: '0.2px',
                                                            boxShadow: '0 2px 6px rgba(0,0,0,0.18)'
                                                        }}>
                                                            <span style={{
                                                                width: '12px',
                                                                height: '12px',
                                                                borderRadius: '50%',
                                                                background: '#D5ED55',
                                                                display: 'inline-flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                flexShrink: 0
                                                            }}>
                                                                <Check size={8} color="#121613" strokeWidth={3.5} />
                                                            </span>
                                                            Verified
                                                        </span>
                                                    )}
                                                </div>
                                                <span style={{ 
                                                    fontSize: '11px', 
                                                    fontWeight: '700', 
                                                    color: '#59655D', 
                                                    display: 'inline-flex', 
                                                    alignItems: 'center', 
                                                    gap: '4px' 
                                                }}>
                                                    <Clock size={11} strokeWidth={2.5} />
                                                    <span>{pkg.duration || '2D / 1N'}</span>
                                                </span>
                                            </div>

                                            {/* Stay Title */}
                                            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '18px', fontWeight: '800', color: '#121613', marginBottom: '6px', lineHeight: 1.3 }}>
                                                {pkg.title}
                                            </h3>
                                            
                                            {/* Stay Accommodation Spec */}
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', color: '#4B5563', fontWeight: '600', marginBottom: '8px' }}>
                                                <Tent size={13} color="#166534" />
                                                <span>{pkg.category || 'High-Altitude Ridge Glamp'} · {pkg.altitude}</span>
                                            </div>

                                            {/* Description snippet */}
                                            <p style={{ 
                                                fontSize: '13px', 
                                                color: '#59655D', 
                                                lineHeight: 1.45, 
                                                marginBottom: '10px',
                                                display: '-webkit-box',
                                                WebkitLineClamp: 2,
                                                WebkitBoxOrient: 'vertical',
                                                overflow: 'hidden'
                                            }}>
                                                {pkg.description}
                                            </p>
                                            
                                            {/* In-Card Included Perks Chips */}
                                            {Array.isArray(pkg.highlights) && pkg.highlights.length > 0 && (
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginBottom: '14px' }}>
                                                    {pkg.highlights.slice(0, 2).map((h, i) => (
                                                        <span key={i} style={{ fontSize: '11px', background: '#F4F6F0', border: '1px solid rgba(18,22,19,0.08)', color: '#374151', padding: '3px 9px', borderRadius: '999px', fontWeight: '600', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                                            <Check size={11} color="#166534" strokeWidth={2.5} />
                                                            <span>{h}</span>
                                                        </span>
                                                    ))}
                                                    {pkg.highlights.length > 2 && (
                                                        <span style={{ fontSize: '10.5px', background: '#F1F3EC', color: '#121613', padding: '3px 8px', borderRadius: '999px', fontWeight: '700' }}>
                                                            +{pkg.highlights.length - 2} more
                                                        </span>
                                                    )}
                                                </div>
                                            )}

                                            {/* Bottom Price & Booking Actions */}
                                            <div style={{ marginTop: 'auto', paddingTop: '12px', borderTop: '1px solid rgba(18, 22, 19, 0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                                                <div>
                                                    <span style={{ fontSize: '10px', color: '#7D8880', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block' }}>
                                                        Starts at
                                                    </span>
                                                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '3px' }}>
                                                        <span style={{ fontFamily: 'var(--font-heading)', fontSize: '20px', fontWeight: '900', color: '#121613' }}>
                                                            ₹{pkg.price.toLocaleString('en-IN')}
                                                        </span>
                                                        <span style={{ fontSize: '11px', color: '#59655D', fontWeight: '600' }}>/ camper</span>
                                                    </div>
                                                </div>
                                                
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    {/* 1. Explore Details Button */}
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            router.push(`/camps/${pkg.id}`);
                                                        }}
                                                        style={{
                                                            padding: '8px 16px',
                                                            minHeight: '36px',
                                                            borderRadius: '10px',
                                                            background: '#F1F3EC',
                                                            border: '1px solid rgba(18, 22, 19, 0.08)',
                                                            color: '#121613',
                                                            fontSize: '12px',
                                                            fontWeight: '800',
                                                            cursor: 'pointer',
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            gap: '3px'
                                                        }}
                                                    >
                                                        <span>Details →</span>
                                                    </button>

                                                    {/* 2. Direct Book Spot */}
                                                    <button 
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleOpenBooking(pkg);
                                                        }}
                                                        className="btn-lime" 
                                                        title="Direct Booking · No Login Required · Zero Upfront Fee"
                                                        style={{ 
                                                            padding: '8px 16px', 
                                                            minHeight: '36px',
                                                            borderRadius: '10px', 
                                                            fontSize: '12px', 
                                                            fontWeight: '800', 
                                                            cursor: 'pointer', 
                                                            display: 'inline-flex', 
                                                            alignItems: 'center', 
                                                            justifyContent: 'center',
                                                            boxShadow: '0 4px 12px rgba(213, 237, 85, 0.35)'
                                                        }}
                                                    >
                                                        <span>Book</span>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                    )}
                    </div>

                    {/* Mobile Swipe Pagination Dots */}
                    {filteredPackages.length > 1 && (
                        <div className="mobile-slider-dots" style={{ marginTop: '8px' }}>
                            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
                                {filteredPackages.map((_, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => {
                                            if (packagesSliderRef.current) {
                                                const cardEl = packagesSliderRef.current.children[idx];
                                                if (cardEl) {
                                                    cardEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
                                                }
                                            }
                                            setActivePackageSlideIdx(idx);
                                        }}
                                        aria-label={`View package slide ${idx + 1}`}
                                        style={{
                                            width: activePackageSlideIdx === idx ? '22px' : '7px',
                                            height: '7px',
                                            borderRadius: '999px',
                                            backgroundColor: activePackageSlideIdx === idx ? '#121613' : 'rgba(18, 22, 19, 0.2)',
                                            border: 'none',
                                            padding: 0,
                                            cursor: 'pointer',
                                            transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
                                        }}
                                    >
                                        <span className="sr-only">View package slide {idx + 1}</span>
                                    </button>
                                ))}
                            </div>
                            <span style={{ fontSize: '11px', fontWeight: '700', color: '#8E9B92', display: 'block', textAlign: 'center', marginTop: '6px' }}>
                                {activePackageSlideIdx + 1} of {filteredPackages.length} packages (Swipe left/right)
                            </span>
                        </div>
                    )}
                </div>
            </motion.section>

            {/* ─────────────────────────────────────────────────────────────
                NEW EDITION: STAYS BY AANANDHAM (Aanandham.Stays)
                Showcasing Handpicked Mountain Properties (The Nest Kalga & Teddys)
            ───────────────────────────────────────────────────────────── */}
            <motion.section
                id="aanandham-stays"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.1 }}
                variants={sectionReveal}
                style={{
                    position: 'relative',
                    padding: 'clamp(54px, 6vw, 84px) clamp(20px, 4vw, 48px)',
                    background: '#070D09',
                    overflow: 'hidden'
                }}
            >
                {/* Background glow highlights */}
                <div style={{
                    position: 'absolute',
                    top: '-15%',
                    left: '5%',
                    width: '450px',
                    height: '450px',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(213,237,85,0.07) 0%, transparent 70%)',
                    pointerEvents: 'none'
                }} />
                <div style={{
                    position: 'absolute',
                    bottom: '-15%',
                    right: '5%',
                    width: '400px',
                    height: '400px',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(34,197,94,0.06) 0%, transparent 70%)',
                    pointerEvents: 'none'
                }} />

                <div style={{ maxWidth: '1440px', margin: '0 auto', width: '100%', position: 'relative', zIndex: 1 }}>
                    {/* Header Row */}
                    <div style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '20px',
                        alignItems: 'flex-end',
                        justifyContent: 'space-between',
                        marginBottom: '36px'
                    }}>
                        <div style={{ flex: 1, minWidth: '280px' }}>
                            <div style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '8px',
                                background: 'rgba(213,237,85,0.12)',
                                border: '1px solid rgba(213,237,85,0.3)',
                                borderRadius: '999px',
                                padding: '5px 14px',
                                marginBottom: '14px'
                            }}>
                                <span style={{
                                    width: '7px',
                                    height: '7px',
                                    borderRadius: '50%',
                                    background: '#D5ED55',
                                    boxShadow: '0 0 8px #D5ED55',
                                    display: 'inline-block',
                                    animation: 'pulse-dot 1.8s ease-in-out infinite'
                                }} />
                                <span style={{ fontSize: '11px', fontWeight: '900', color: '#D5ED55', letterSpacing: '1px', textTransform: 'uppercase' }}>
                                    Now Open · Aanandham.Stays
                                </span>
                            </div>
                            <h2 style={{
                                fontFamily: 'var(--font-heading)',
                                fontSize: 'clamp(28px, 4vw, 42px)',
                                fontWeight: '900',
                                color: '#FFFFFF',
                                margin: '0 0 10px',
                                letterSpacing: '-0.03em',
                                lineHeight: 1.15
                            }}>
                                Stays by Aanandham<span style={{ color: '#D5ED55' }}>.Stays</span>
                            </h2>
                            <p style={{
                                fontSize: 'clamp(14px, 1.4vw, 16px)',
                                color: '#A2B6A6',
                                lineHeight: 1.65,
                                margin: 0,
                                maxWidth: '620px'
                            }}>
                                Our new boutique edition — owner-operated, personally verified mountain stays. Every detail handpicked by our team, from Himalayan sunrises to campfire dinners.
                            </p>
                        </div>

                        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                            <a
                                href="https://wa.me/919074858014?text=Hi%20Aanandham!%20I%20want%20to%20know%20more%20about%20Aanandham.Stays%20in%20Himachal."
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    background: 'rgba(255,255,255,0.08)',
                                    color: '#FFFFFF',
                                    fontWeight: '800',
                                    fontSize: '13px',
                                    padding: '11px 22px',
                                    borderRadius: '12px',
                                    textDecoration: 'none',
                                    border: '1px solid rgba(255,255,255,0.18)',
                                    transition: 'all 0.2s ease'
                                }}
                            >
                                Enquire on WhatsApp →
                            </a>
                        </div>
                    </div>

                    {/* ── TWO FEATURED PROPERTY CARDS ── */}
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 360px), 1fr))',
                        gap: '20px'
                    }}>
                        {(() => {
                            const isRealImg = (u) => typeof u === 'string' && u.trim() && !u.includes('images.unsplash.com');
                            const kalgaCamp = campsList?.find(c => c.id === 'cmu7f7c7q0001jf2bn12igi66' || c.id === 'the-nest-kalga' || c.slug === 'the-nest-kalga');
                            const teddyCamp = campsList?.find(c => c.id === 'pkg-kolukkumalai-teddy-domes' || c.slug === 'kolukkumalai-teddy-domes' || c.id?.includes('teddy'));
                            const kalgaPhoto = isRealImg(kalgaCamp?.image) ? kalgaCamp.image : (Array.isArray(kalgaCamp?.gallery) ? kalgaCamp.gallery.find(isRealImg) : null);
                            const teddyPhoto = isRealImg(teddyCamp?.image) ? teddyCamp.image : (Array.isArray(teddyCamp?.gallery) ? teddyCamp.gallery.find(isRealImg) : '/images/teddy/teddy-dome-1.jpg');
                            const kalgaPrice = Number(kalgaCamp?.price ?? kalgaCamp?.basePrice ?? 0);
                            const teddyPrice = Number(teddyCamp?.price ?? teddyCamp?.basePrice ?? 0);
                            return (<>
                        {/* ── CARD 1: The Nest Kalga (LIVE AVAILABLE) ── */}
                        <div
                            onClick={() => router.push('/camps/the-nest-kalga')}
                            style={{
                                background: 'rgba(255,255,255,0.04)',
                                border: '1px solid rgba(213,237,85,0.25)',
                                borderRadius: '24px',
                                overflow: 'hidden',
                                cursor: 'pointer',
                                transition: 'transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease',
                                position: 'relative',
                                display: 'flex',
                                flexDirection: 'column'
                            }}
                            onMouseEnter={e => {
                                e.currentTarget.style.transform = 'translateY(-4px)';
                                e.currentTarget.style.boxShadow = '0 16px 40px rgba(0,0,0,0.5), 0 0 20px rgba(213,237,85,0.12)';
                                e.currentTarget.style.borderColor = 'rgba(213,237,85,0.45)';
                            }}
                            onMouseLeave={e => {
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = 'none';
                                e.currentTarget.style.borderColor = 'rgba(213,237,85,0.25)';
                            }}
                        >
                            {/* Image Header — Live PMS photo when available, placeholder only if missing */}
                            <div style={{ height: '220px', position: 'relative', overflow: 'hidden', background: 'radial-gradient(circle at 50% 40%, #162419 0%, #0A130C 100%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                {kalgaPhoto ? (
                                    <>
                                        <img
                                            src={kalgaPhoto}
                                            alt={kalgaCamp?.title || 'The Nest Kalga by Aanandham.Go'}
                                            style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.9 }}
                                            loading="lazy"
                                        />
                                        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0.3) 0%, transparent 40%, rgba(0,0,0,0.75) 100%)' }} />
                                    </>
                                ) : (
                                    <>
                                        <Mountain size={44} color="#D5ED55" strokeWidth={1.5} style={{ opacity: 0.85 }} />
                                        <span style={{ fontSize: '11px', fontWeight: '800', color: '#D5ED55', letterSpacing: '0.5px', textTransform: 'uppercase' }}>{kalgaCamp?.altitude || '8,000 FT'} Alpine Sanctuary</span>
                                        <span style={{ fontSize: '10px', color: '#6B8A72', fontWeight: '600' }}>Live Photos Being Verified</span>
                                    </>
                                )}

                                {/* Top Badges */}
                                <div style={{ position: 'absolute', top: '14px', left: '14px', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                                    <span style={{ background: '#D5ED55', color: '#121613', fontSize: '10.5px', fontWeight: '900', padding: '4px 10px', borderRadius: '999px' }}>
                                        Cottages &amp; Cabins
                                    </span>
                                    <span style={{ background: '#E5A93B', color: '#121613', fontSize: '10.5px', fontWeight: '800', padding: '4px 10px', borderRadius: '999px' }}>
                                        8,000 FT
                                    </span>
                                </div>

                                {/* Live Available Bottom-Right */}
                                <div style={{
                                    position: 'absolute',
                                    bottom: '12px',
                                    right: '14px',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '5px',
                                    background: 'rgba(22,101,52,0.92)',
                                    border: '1px solid #166534',
                                    padding: '4px 10px',
                                    borderRadius: '999px',
                                    backdropFilter: 'blur(6px)'
                                }}>
                                    <span className="live-available-dot" />
                                    <span style={{ fontSize: '10.5px', fontWeight: '800', color: '#FFFFFF' }}>Live Available</span>
                                </div>
                            </div>

                            {/* Card Body */}
                            <div style={{ padding: '22px 24px 24px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', flexWrap: 'wrap' }}>
                                    <span style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '5px',
                                        background: 'rgba(213,237,85,0.12)',
                                        border: '1px solid rgba(213,237,85,0.3)',
                                        color: '#D5ED55',
                                        fontSize: '10.5px',
                                        fontWeight: '900',
                                        padding: '3px 10px',
                                        borderRadius: '999px'
                                    }}>
                                        <span style={{
                                            width: '13px',
                                            height: '13px',
                                            borderRadius: '50%',
                                            background: '#D5ED55',
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            flexShrink: 0
                                        }}>
                                            <Check size={8} color="#121613" strokeWidth={3.5} />
                                        </span>
                                        by Aanandham.Stays
                                    </span>
                                    <span style={{ fontSize: '11px', color: '#6B8A72', fontWeight: '600' }}>
                                        Kasol · Parvati Valley, Himachal
                                    </span>
                                </div>

                                <h3 style={{ fontSize: 'clamp(18px, 2.2vw, 22px)', fontWeight: '900', color: '#FFFFFF', marginBottom: '8px', lineHeight: 1.25, margin: '0 0 8px' }}>
                                    The Nest Kalga by Aanandham.Go
                                </h3>
                                <p style={{ fontSize: '13px', color: '#A2B6A6', lineHeight: 1.55, marginBottom: '16px', margin: '0 0 16px' }}>
                                    Solar-powered mountain basecamp with panoramic sunrise deck, 10-bed dorm, private balcony rooms &amp; guided ridge treks.
                                </p>

                                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '20px' }}>
                                    {['Sunrise Deck', 'Campfire & BBQ', 'Guided Trek', 'Solar Powered'].map((f, i) => (
                                        <span key={i} style={{ fontSize: '11px', fontWeight: '700', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#D5ED55', padding: '4px 10px', borderRadius: '8px' }}>
                                            ✓ {f}
                                        </span>
                                    ))}
                                </div>

                                <div style={{ marginTop: 'auto', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                                    <div>
                                        <div style={{ fontSize: '10px', fontWeight: '700', color: '#6B8A72', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Starts at</div>
                                        <div style={{ fontFamily: 'var(--font-heading)', fontSize: '22px', fontWeight: '900', color: '#D5ED55', lineHeight: 1 }}>
                                            {kalgaPrice > 0 ? `₹${kalgaPrice.toLocaleString('en-IN')}` : 'Live Rate'} <span style={{ fontSize: '11px', fontWeight: '600', color: '#A2B6A6' }}>/ bed / night</span>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        <button
                                            onClick={e => {
                                                e.stopPropagation();
                                                router.push('/camps/the-nest-kalga');
                                            }}
                                            style={{
                                                padding: '9px 16px',
                                                borderRadius: '10px',
                                                background: 'rgba(255,255,255,0.08)',
                                                border: '1px solid rgba(255,255,255,0.16)',
                                                color: '#FFFFFF',
                                                fontSize: '12.5px',
                                                fontWeight: '800',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            Details →
                                        </button>
                                        <button
                                            onClick={e => {
                                                e.stopPropagation();
                                                const kalgaCamp = campsList?.find(c => c.id === 'cmu7f7c7q0001jf2bn12igi66' || c.id === 'the-nest-kalga');
                                                if (kalgaCamp) {
                                                    setSelectedPackage(kalgaCamp);
                                                    setIsBookingModalOpen(true);
                                                } else {
                                                    router.push('/camps/the-nest-kalga');
                                                }
                                            }}
                                            style={{
                                                padding: '9px 18px',
                                                borderRadius: '10px',
                                                background: '#D5ED55',
                                                border: 'none',
                                                color: '#121613',
                                                fontSize: '12.5px',
                                                fontWeight: '900',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            Book Now
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* ── CARD 2: Kolukkumalai Teddy's (LIVE IN MUNNAR) ── */}
                        <div
                            onClick={() => router.push('/camps/pkg-kolukkumalai-teddy-domes')}
                            style={{
                                background: 'rgba(255,255,255,0.04)',
                                border: '1px solid rgba(213,237,85,0.25)',
                                borderRadius: '24px',
                                overflow: 'hidden',
                                cursor: 'pointer',
                                transition: 'transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease',
                                position: 'relative',
                                display: 'flex',
                                flexDirection: 'column'
                            }}
                            onMouseEnter={e => {
                                e.currentTarget.style.transform = 'translateY(-4px)';
                                e.currentTarget.style.boxShadow = '0 16px 40px rgba(0,0,0,0.5), 0 0 20px rgba(213,237,85,0.12)';
                                e.currentTarget.style.borderColor = 'rgba(213,237,85,0.45)';
                            }}
                            onMouseLeave={e => {
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = 'none';
                                e.currentTarget.style.borderColor = 'rgba(213,237,85,0.25)';
                            }}
                        >
                            {/* Image Header */}
                            <div style={{ height: '220px', position: 'relative', overflow: 'hidden', background: '#0D1A10' }}>
                                <img
                                    src={teddyPhoto}
                                    alt={teddyCamp?.title || "Kolukkumalai Teddy's Campsite"}
                                    style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.88 }}
                                    loading="lazy"
                                />
                                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0.3) 0%, transparent 40%, rgba(0,0,0,0.75) 100%)' }} />

                                {/* Top Badges */}
                                <div style={{ position: 'absolute', top: '14px', left: '14px', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                                    <span style={{ background: '#D5ED55', color: '#121613', fontSize: '10.5px', fontWeight: '900', padding: '4px 10px', borderRadius: '999px' }}>
                                        Sky Deck &amp; Domes
                                    </span>
                                    <span style={{ background: '#E5A93B', color: '#121613', fontSize: '10.5px', fontWeight: '800', padding: '4px 10px', borderRadius: '999px' }}>
                                        7,100 FT
                                    </span>
                                </div>

                                {/* Live Available Bottom-Right */}
                                <div style={{
                                    position: 'absolute',
                                    bottom: '12px',
                                    right: '14px',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '5px',
                                    background: 'rgba(22,101,52,0.92)',
                                    border: '1px solid #166534',
                                    padding: '4px 10px',
                                    borderRadius: '999px',
                                    backdropFilter: 'blur(6px)'
                                }}>
                                    <span className="live-available-dot" />
                                    <span style={{ fontSize: '10.5px', fontWeight: '800', color: '#FFFFFF' }}>Live Available</span>
                                </div>
                            </div>

                            {/* Card Body */}
                            <div style={{ padding: '22px 24px 24px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', flexWrap: 'wrap' }}>
                                    <span style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '5px',
                                        background: 'rgba(213,237,85,0.12)',
                                        border: '1px solid rgba(213,237,85,0.3)',
                                        color: '#D5ED55',
                                        fontSize: '10.5px',
                                        fontWeight: '900',
                                        padding: '3px 10px',
                                        borderRadius: '999px'
                                    }}>
                                        <span style={{
                                            width: '13px',
                                            height: '13px',
                                            borderRadius: '50%',
                                            background: '#D5ED55',
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            flexShrink: 0
                                        }}>
                                            <Check size={8} color="#121613" strokeWidth={3.5} />
                                        </span>
                                        by Aanandham.Stays
                                    </span>
                                    <span style={{ fontSize: '11px', color: '#6B8A72', fontWeight: '600' }}>
                                        Suryanelli / Kolukkumalai, Munnar
                                    </span>
                                </div>

                                <h3 style={{ fontSize: 'clamp(18px, 2.2vw, 22px)', fontWeight: '900', color: '#FFFFFF', marginBottom: '8px', lineHeight: 1.25, margin: '0 0 8px' }}>
                                    Kolukkumalai Teddy's Campsite — Sky Deck &amp; Kolukkumalai Sunrise
                                </h3>
                                <p style={{ fontSize: '13px', color: '#A2B6A6', lineHeight: 1.55, marginBottom: '16px', margin: '0 0 16px' }}>
                                    Sky deck &amp; geodesic dome sanctuary overlooking Suryanelli tea valleys with 4x4 sunrise safari to Kolukkumalai summit.
                                </p>

                                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '20px' }}>
                                    {['4x4 Sunrise Safari', 'Sky Deck & Domes', 'Campfire & BBQ', 'Sunset Ridge Trek'].map((f, i) => (
                                        <span key={i} style={{ fontSize: '11px', fontWeight: '700', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#D5ED55', padding: '4px 10px', borderRadius: '8px' }}>
                                            ✓ {f}
                                        </span>
                                    ))}
                                </div>

                                <div style={{ marginTop: 'auto', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                                    <div>
                                        <div style={{ fontSize: '10px', fontWeight: '700', color: '#6B8A72', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Starts at</div>
                                        <div style={{ fontFamily: 'var(--font-heading)', fontSize: '22px', fontWeight: '900', color: '#D5ED55', lineHeight: 1 }}>
                                            {teddyPrice > 0 ? `₹${teddyPrice.toLocaleString('en-IN')}` : 'Live Rate'} <span style={{ fontSize: '11px', fontWeight: '600', color: '#A2B6A6' }}>/ camper</span>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        <button
                                            onClick={e => {
                                                e.stopPropagation();
                                                router.push('/camps/pkg-kolukkumalai-teddy-domes');
                                            }}
                                            style={{
                                                padding: '9px 16px',
                                                borderRadius: '10px',
                                                background: 'rgba(255,255,255,0.08)',
                                                border: '1px solid rgba(255,255,255,0.16)',
                                                color: '#FFFFFF',
                                                fontSize: '12.5px',
                                                fontWeight: '800',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            Details →
                                        </button>
                                        <button
                                            onClick={e => {
                                                e.stopPropagation();
                                                if (teddyCamp) {
                                                    setSelectedPackage(teddyCamp);
                                                    setIsBookingModalOpen(true);
                                                } else {
                                                    router.push('/camps/pkg-kolukkumalai-teddy-domes');
                                                }
                                            }}
                                            style={{
                                                padding: '9px 18px',
                                                borderRadius: '10px',
                                                background: '#D5ED55',
                                                border: 'none',
                                                color: '#121613',
                                                fontSize: '12.5px',
                                                fontWeight: '900',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            Book Now
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                        </>);
                        })()}
                    </div>
                </div>
            </motion.section>

            {/* ─────────────────────────────────────────────────────────────
                4. PROGRAM SECTION (2-Day / 1-Night Expedition Schedule)
                   "What we've planned for you:"
            ───────────────────────────────────────────────────────────── */}
            <motion.section 
                id="program" 
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.1 }}
                variants={sectionReveal}
                style={{ position: 'relative', padding: 'clamp(54px, 6vw, 84px) clamp(20px, 4vw, 48px)', background: '#F8F9F5' }}
            >
                <div style={{ maxWidth: '1440px', margin: '0 auto', width: '100%' }}>
                    
                    {/* Header Row */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '20px', marginBottom: '40px' }}>
                        <div>
                            <div className="star-badge" style={{ marginBottom: '10px' }}>
                                <span className="star-icon">★</span> 2-DAY / 1-NIGHT EXPEDITION SCHEDULE
                            </div>
                            <h2 style={{
                                fontFamily: 'var(--font-heading)',
                                fontSize: 'clamp(28px, 4vw, 44px)',
                                fontWeight: '800',
                                color: '#121613',
                                letterSpacing: '-0.035em',
                                margin: 0
                            }}>
                                What we’ve <span className="text-marker-4">planned for you</span>:
                            </h2>
                        </div>

                        <p style={{ fontSize: '14.5px', color: '#59655D', margin: 0, maxWidth: '460px', lineHeight: 1.65 }}>
                            A complete, balanced 2-Day / 1-Night wilderness rhythm: from sunset ridge hikes and starlit campfire BBQ to 4:30 AM sunrise 4x4 Jeep convoys.
                        </p>
                    </div>

                    {/* Mobile Day Selector Tabs */}
                    <div className="schedule-mobile-tabs">
                        {PROGRAM_DAYS.map((item, idx) => {
                            const isDayActive = activeDayIdx === idx;
                            return (
                                <button
                                    key={idx}
                                    type="button"
                                    onClick={() => setActiveDayIdx(idx)}
                                    className={`schedule-tab-pill ${isDayActive ? 'is-active' : ''}`}
                                >
                                    <span className="tab-pill-day">{item.day}</span>
                                    <span className="tab-pill-sub">
                                        {idx === 0 ? '· Afternoon & BBQ' : '· Sunrise Safari'}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {/* 2-Day Schedule Grid: Side-by-Side on desktop, selectable active tab on mobile */}
                    <div className="schedule-grid-desktop">
                        {PROGRAM_DAYS.map((item, idx) => (
                            <motion.div
                                key={idx}
                                variants={cardReveal}
                                whileHover={{ y: -4, boxShadow: '0 20px 40px rgba(0,0,0,0.06)' }}
                                transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                                className={`schedule-day-card ${activeDayIdx === idx ? 'is-active-day' : ''}`}
                                style={{
                                    background: '#FFFFFF',
                                    border: '1px solid rgba(18, 22, 19, 0.09)',
                                    borderRadius: '24px',
                                    padding: 'clamp(24px, 3.5vw, 34px)',
                                    flexDirection: 'column',
                                    position: 'relative',
                                    boxShadow: '0 6px 20px rgba(0,0,0,0.03)',
                                    transition: 'border-color 0.25s ease, box-shadow 0.25s ease'
                                }}
                            >
                                {/* Top Header: Number Pill + Day Badge */}
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <span style={{
                                            fontFamily: 'monospace',
                                            fontSize: '18px',
                                            fontWeight: '900',
                                            color: '#166534',
                                            background: 'rgba(22, 101, 52, 0.08)',
                                            padding: '4px 12px',
                                            borderRadius: '10px',
                                            letterSpacing: '-0.5px'
                                        }}>
                                            {`0${idx + 1}`}
                                        </span>
                                        <span style={{
                                            fontSize: '12px',
                                            fontWeight: '800',
                                            color: '#166534',
                                            letterSpacing: '0.5px',
                                            textTransform: 'uppercase'
                                        }}>
                                            {item.day}
                                        </span>
                                    </div>

                                    <span style={{
                                        fontSize: '11px',
                                        fontWeight: '800',
                                        color: '#B45309',
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.8px',
                                        background: 'rgba(229, 169, 59, 0.14)',
                                        padding: '5px 12px',
                                        borderRadius: '999px',
                                        border: '1px solid rgba(229, 169, 59, 0.3)'
                                    }}>
                                        {item.badge}
                                    </span>
                                </div>

                                {/* Title & Subtitle */}
                                <h3 style={{
                                    fontFamily: 'var(--font-heading)',
                                    fontSize: 'clamp(20px, 2.2vw, 24px)',
                                    fontWeight: '800',
                                    color: '#121613',
                                    margin: '0 0 6px',
                                    lineHeight: 1.25,
                                    letterSpacing: '-0.02em'
                                }}>
                                    {item.title}
                                </h3>

                                <p style={{
                                    fontSize: '13px',
                                    fontWeight: '500',
                                    color: '#71717A',
                                    lineHeight: 1.5,
                                    margin: '0 0 16px'
                                }}>
                                    {item.subtitle}
                                </p>

                                {/* Tag Pills */}
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '22px' }}>
                                    {item.tags.map((tag, tidx) => (
                                        <span
                                            key={tidx}
                                            style={{
                                                fontSize: '11px',
                                                fontWeight: '700',
                                                color: '#166534',
                                                background: '#F0FDF4',
                                                border: '1px solid #DCFCE7',
                                                padding: '3px 9px',
                                                borderRadius: '6px'
                                            }}
                                        >
                                            {tag}
                                        </span>
                                    ))}
                                </div>

                                {/* Divider */}
                                <div style={{ height: '1px', background: 'rgba(18, 22, 19, 0.06)', margin: '0 0 20px' }} />

                                {/* Step-by-Step Vertical Timeline */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', position: 'relative' }}>
                                    {item.schedule.map((step, sidx) => (
                                        <div 
                                            key={sidx}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'flex-start',
                                                gap: '14px',
                                                position: 'relative'
                                            }}
                                        >
                                            {/* Time Pill Badge */}
                                            <div style={{
                                                flexShrink: 0,
                                                minWidth: '78px',
                                                background: '#F4F5F1',
                                                border: '1px solid rgba(18, 22, 19, 0.08)',
                                                borderRadius: '8px',
                                                padding: '4px 8px',
                                                textAlign: 'center',
                                                fontSize: '11px',
                                                fontWeight: '800',
                                                color: '#121613',
                                                letterSpacing: '-0.2px',
                                                marginTop: '2px'
                                            }}>
                                                {step.time}
                                            </div>

                                            {/* Step Content */}
                                            <div style={{ flex: 1 }}>
                                                <div style={{
                                                    fontSize: '13.5px',
                                                    fontWeight: '700',
                                                    color: '#121613',
                                                    marginBottom: '3px',
                                                    lineHeight: 1.35
                                                }}>
                                                    {step.title}
                                                </div>
                                                <div style={{
                                                    fontSize: '12.5px',
                                                    color: '#59655D',
                                                    lineHeight: 1.55
                                                }}>
                                                    {step.desc}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {/* Bottom CTA Helper (Responsive Mobile + Single Connect Button) */}
                    <div className="custom-itinerary-banner">
                        <div className="custom-itinerary-text-wrap">
                            <span className="custom-itinerary-icon">🌲</span>
                            <span className="custom-itinerary-text">
                                Need a customized itinerary or private corporate batch?
                            </span>
                        </div>
                        <a
                            href={waLink('Hi Aanandham Team! I would like to enquire about a customized itinerary or private corporate batch.')}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="custom-itinerary-btn"
                        >
                            <WhatsAppIcon size={14} color="#121613" />
                            <span>Connect</span>
                            <span style={{ fontSize: '12px', marginLeft: '1px' }}>→</span>
                        </a>
                    </div>

                </div>
            </motion.section>

            {/* ─────────────────────────────────────────────────────────────
                7. EXPERIENCE (Ref Screenshot 2 Batch 2 - media_1786655245998.png)
                   - Pinned sticky left headline while right cards scroll until section end
            ───────────────────────────────────────────────────────────── */}
            <motion.section 
                id="experience" 
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.1 }}
                variants={sectionReveal}
                style={SECTION_PAD}
            >
                <div style={CONTAINER}>
                    <div className="sticky-split-grid" style={{ alignItems: 'flex-start', gap: 'clamp(32px, 4vw, 56px)' }}>
                        
                        {/* Sticky Pinned Left Header */}
                        <motion.div 
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.15 }}
                            variants={fadeInLeft}
                            className="sticky-pinned-col reveal-fade-left" 
                            style={{ position: 'sticky', top: '100px' }}
                        >
                            <div className="star-badge" style={{ marginBottom: '14px' }}>
                                <span className="star-icon">★</span> WILDERNESS EXPERIENCES
                            </div>
                            <h2 style={{
                                fontFamily: 'var(--font-heading)',
                                fontSize: 'clamp(32px, 4.5vw, 48px)',
                                fontWeight: '800',
                                color: '#121613',
                                letterSpacing: '-0.035em',
                                lineHeight: 1.18,
                                marginBottom: '16px'
                            }}>
                                Body, soul, mind, and connection — <span className="text-marker-3">we've got it all</span>
                            </h2>
                            <p style={{ fontSize: '15.5px', color: '#59655D', lineHeight: 1.65, margin: 0, maxWidth: '420px' }}>
                                From sunrise summit treks and rugged 4x4 jeep safaris to starlit acoustic campfires and organic tea heritage, every moment is crafted for a true wilderness reconnect.
                            </p>
                        </motion.div>

                        {/* Scrolling Right Cards (Icon Above, Straight in Sight) */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
                            {EXPERIENCE_ITEMS.map((exp, idx) => (
                                <motion.div
                                    key={idx}
                                    initial="hidden"
                                    whileInView="visible"
                                    viewport={{ once: true, amount: 0.15 }}
                                    variants={cardReveal}
                                    className={`hover-lift reveal-fade-up reveal-delay-${(idx % 4) + 1}`}
                                    style={{
                                        background: '#FFFFFF',
                                        border: '1px solid rgba(18, 22, 19, 0.08)',
                                        borderRadius: '22px',
                                        padding: '24px 24px',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        justifyContent: 'space-between',
                                        boxShadow: '0 4px 16px rgba(0,0,0,0.02)',
                                        minHeight: '210px'
                                    }}
                                >
                                    {/* Icon & Category Header Row */}
                                    <div>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: '#F1F3EC', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                                    <exp.icon size={20} strokeWidth={2} />
                                                </div>
                                                <span style={{ fontSize: '11px', fontWeight: '800', color: '#8E9B92', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                                                    {exp.category}
                                                </span>
                                            </div>
                                            <span style={{ fontSize: '11px', color: '#B5C0B8', fontWeight: '800' }}>
                                                0{idx + 1}
                                            </span>
                                        </div>

                                        {/* Title in Sight */}
                                        <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '19px', fontWeight: '800', color: '#121613', marginBottom: '8px', lineHeight: 1.3 }}>
                                            {exp.title}
                                        </h3>

                                        {/* Compact Paragraph */}
                                        <p style={{ fontSize: '13.5px', color: '#59655D', lineHeight: 1.55, margin: 0 }}>
                                            {exp.desc}
                                        </p>
                                    </div>
                                </motion.div>
                            ))}
                        </div>

                    </div>
                </div>
            </motion.section>

            {/* ─────────────────────────────────────────────────────────────
                8. CUSTOM ARRANGEMENTS & EVENTS (Interactive Cork Notice Board)
            ───────────────────────────────────────────────────────────── */}
            {/* ─────────────────────────────────────────────────────────────
                8. CUSTOM ARRANGEMENTS & EVENTS (Full-Bleed Space-Saving Roughed Paper Scraps Slider)
            ───────────────────────────────────────────────────────────── */}
            <motion.section 
                id="arrangements" 
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.1 }}
                variants={sectionReveal}
                style={{ position: 'relative', padding: '70px 0', background: '#F8F9F5', width: '100%' }}
            >
                <style dangerouslySetInnerHTML={{__html: `
                    #arrangements {
                        overflow: visible !important;
                        width: 100% !important;
                        max-width: 100% !important;
                        box-sizing: border-box !important;
                        padding: 80px 0 !important;
                    }
                    .events-horizontal-track {
                        display: grid !important;
                        grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)) !important;
                        gap: clamp(20px, 2.5vw, 32px) !important;
                        max-width: 1400px !important;
                        margin: 0 auto !important;
                        padding: 36px clamp(28px, 4vw, 56px) 44px !important;
                        box-sizing: border-box !important;
                        width: 100% !important;
                        align-items: stretch !important;
                        overflow: visible !important;
                    }
                    .events-horizontal-card {
                        width: 100% !important;
                        max-width: 100% !important;
                        min-width: 0 !important;
                        box-sizing: border-box !important;
                        margin: 0 !important;
                        overflow: visible !important;
                    }
                    .events-nav-arrows {
                        display: none !important;
                    }
                    @media (max-width: 960px) {
                        .events-nav-arrows {
                            display: flex !important;
                            gap: 8px !important;
                        }
                        .events-horizontal-track {
                            display: flex !important;
                            overflow-x: auto !important;
                            overflow-y: visible !important;
                            scroll-snap-type: x mandatory !important;
                            scroll-behavior: smooth !important;
                            -webkit-overflow-scrolling: touch !important;
                            gap: 18px !important;
                            padding: 32px calc((100vw - min(84vw, 340px)) / 2) 44px !important;
                            scroll-padding: 0 calc((100vw - min(84vw, 340px)) / 2) !important;
                            scrollbar-width: none !important;
                            width: 100% !important;
                            max-width: 100% !important;
                            box-sizing: border-box !important;
                        }
                        .events-horizontal-track::-webkit-scrollbar {
                            display: none !important;
                        }
                        .events-horizontal-card {
                            flex: 0 0 min(84vw, 340px) !important;
                            width: min(84vw, 340px) !important;
                            max-width: 340px !important;
                            min-width: 270px !important;
                            scroll-snap-align: center !important;
                            scroll-snap-stop: always !important;
                            margin: 0 !important;
                            overflow: visible !important;
                        }
                    }
                `}} />
                {/* Header Row with Centered Max-Width */}
                <div style={{ maxWidth: '1440px', margin: '0 auto 28px', padding: '0 clamp(20px, 4vw, 48px)', width: '100%', boxSizing: 'border-box' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '16px' }}>
                        <div>
                            <div className="star-badge" style={{ marginBottom: '8px' }}>
                                <span className="star-icon">★</span> ARRANGEMENTS & EVENTS
                            </div>
                            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(24px, 3.5vw, 38px)', fontWeight: '800', color: '#121613', letterSpacing: '-0.03em', margin: 0 }}>
                                Tailored Wilderness Arrangements For Every Tribe
                            </h2>
                        </div>

                        {/* Navigation Arrows (Visible on swipe screens) */}
                        <div className="events-nav-arrows" style={{ display: 'flex', gap: '8px' }}>
                            <button
                                onClick={() => {
                                    const el = document.getElementById('events-slider-track');
                                    if (el) {
                                        const cardW = el.children[0]?.offsetWidth || 340;
                                        el.scrollBy({ left: -(cardW + 16), behavior: 'smooth' });
                                    }
                                }}
                                aria-label="Previous Event"
                                style={{
                                    width: '38px',
                                    height: '38px',
                                    borderRadius: '50%',
                                    background: '#FFFFFF',
                                    border: '1px solid rgba(18, 22, 19, 0.12)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '14px',
                                    fontWeight: '800',
                                    color: '#121613',
                                    cursor: 'pointer',
                                    boxShadow: '0 2px 6px rgba(0,0,0,0.04)',
                                    transition: 'all 0.2s ease'
                                }}
                            >
                                ←
                            </button>
                            <button
                                onClick={() => {
                                    const el = document.getElementById('events-slider-track');
                                    if (el) {
                                        const cardW = el.children[0]?.offsetWidth || 340;
                                        el.scrollBy({ left: cardW + 16, behavior: 'smooth' });
                                    }
                                }}
                                aria-label="Next Event"
                                style={{
                                    width: '38px',
                                    height: '38px',
                                    borderRadius: '50%',
                                    background: '#FFFFFF',
                                    border: '1px solid rgba(18, 22, 19, 0.12)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '14px',
                                    fontWeight: '800',
                                    color: '#121613',
                                    cursor: 'pointer',
                                    boxShadow: '0 2px 6px rgba(0,0,0,0.04)',
                                    transition: 'all 0.2s ease'
                                }}
                            >
                                →
                            </button>
                        </div>
                    </div>
                </div>

                {/* Full-Bleed Roughed Paper Scraps Horizontal Track */}
                <div 
                    id="events-slider-track" 
                    className="events-horizontal-track"
                >
                    {EVENT_ARRANGEMENTS.map((ev, idx) => (
                        <motion.div 
                            key={idx} 
                            className="events-horizontal-card roughed-paper-scrap"
                            whileHover={{
                                y: -10,
                                rotate: 0,
                                scale: 1.02,
                                boxShadow: '0 24px 50px rgba(0, 0, 0, 0.14)'
                            }}
                            whileTap={{ scale: 0.98 }}
                            transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                            style={{
                                background: ev.paperBg,
                                borderColor: ev.borderTint,
                                transform: `rotate(${ev.rotation})`,
                                cursor: 'pointer',
                                padding: '24px 22px',
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'space-between',
                                minHeight: '340px'
                            }}
                            onClick={() => openBookingModal(null, { title: ev.title, date: 'Custom Dates' })}
                        >
                            {/* Realistic Crumpled Paper Crease Overlay */}
                            <div className="crumpled-crease-overlay" />

                            {/* Top Translucent Frosted Scotch Tape Strip */}
                            <div 
                                className="scotch-tape-strip" 
                                style={{ transform: `translateX(-50%) rotate(${ev.tapeAngle})` }} 
                            />

                            {/* Bottom Corner Scotch Tape Accent */}
                            <div className="corner-tape-scrap" />

                            <div>
                                {/* Top Row: Tag Code + Vintage Rubber Ink Stamp */}
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', position: 'relative', zIndex: 2 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <img
                                            src="/logo.png"
                                            alt="Aanandham Logo"
                                            style={{
                                                height: '18px',
                                                width: '18px',
                                                objectFit: 'contain',
                                                borderRadius: '50%',
                                                border: '1px solid rgba(0,0,0,0.12)'
                                            }}
                                         loading="lazy" decoding="async"/>
                                        <span style={{
                                            fontSize: '9px',
                                            fontWeight: '900',
                                            letterSpacing: '1px',
                                            textTransform: 'uppercase',
                                            color: '#657268',
                                            background: 'rgba(0,0,0,0.06)',
                                            padding: '2px 6px',
                                            borderRadius: '4px',
                                            fontFamily: 'monospace'
                                        }}>
                                            {ev.tagCode}
                                        </span>
                                    </div>

                                    {/* Vintage Rubber Ink Stamp */}
                                    <div
                                        style={{
                                            border: `1.5px solid ${ev.stampColor}`,
                                            outline: `1px dashed ${ev.stampColor}`,
                                            outlineOffset: '2px',
                                            color: ev.stampColor,
                                            padding: '2px 6px',
                                            borderRadius: '4px',
                                            fontSize: '8px',
                                            fontWeight: '900',
                                            letterSpacing: '0.8px',
                                            textTransform: 'uppercase',
                                            transform: 'rotate(-2deg)',
                                            background: 'rgba(255,255,255,0.85)',
                                            userSelect: 'none'
                                        }}
                                    >
                                        {ev.stamp}
                                    </div>
                                </div>

                                {/* Icon & Title */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px', position: 'relative', zIndex: 2 }}>
                                    <div style={{
                                        width: '38px',
                                        height: '38px',
                                        borderRadius: '12px',
                                        background: 'rgba(18, 22, 19, 0.07)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: '#121613',
                                        fontSize: '16px',
                                        flexShrink: 0
                                    }}>
                                        <ev.iconClass size={16} />
                                    </div>
                                    <div>
                                        <span style={{ fontSize: '10.5px', fontWeight: '800', color: ev.accentColor, letterSpacing: '0.6px', textTransform: 'uppercase', display: 'block' }}>
                                            {ev.badge}
                                        </span>
                                        <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '18px', fontWeight: '800', color: '#121613', margin: 0, lineHeight: 1.2 }}>
                                            {ev.title}
                                        </h3>
                                    </div>
                                </div>

                                {/* Description */}
                                <p style={{ fontSize: '13px', color: '#4E5A52', lineHeight: 1.55, margin: '0 0 12px', position: 'relative', zIndex: 2 }}>
                                    {ev.desc}
                                </p>

                                {/* Features Checklist */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '14px', position: 'relative', zIndex: 2 }}>
                                    {ev.features.slice(0, 3).map((feat, fIdx) => (
                                        <div key={fIdx} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#2B372E', fontWeight: '600' }}>
                                            <span style={{ color: '#166534', fontWeight: '800', fontSize: '12px' }}>✓</span>
                                            <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{feat}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Bottom Capacity Bar & Action */}
                            <div style={{
                                marginTop: 'auto',
                                paddingTop: '10px',
                                borderTop: '1px dashed rgba(18, 22, 19, 0.16)',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '8px',
                                position: 'relative',
                                zIndex: 2
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{
                                        fontSize: '11px',
                                        fontWeight: '800',
                                        color: ev.accentColor,
                                        background: 'rgba(0,0,0,0.04)',
                                        padding: '3px 8px',
                                        borderRadius: '6px'
                                    }}>
                                        {ev.statPill}
                                    </span>
                                    <span style={{
                                        fontSize: '11.5px',
                                        fontWeight: '800',
                                        color: '#121613',
                                        background: ev.btnBg,
                                        padding: '4px 12px',
                                        borderRadius: '6px',
                                        boxShadow: '0 2px 6px rgba(0, 0, 0, 0.12)'
                                    }}>
                                        Inquire →
                                    </span>
                                </div>

                                {/* Bottom Marginal Handwritten Note */}
                                <div style={{
                                    fontStyle: 'italic',
                                    fontSize: '11.5px',
                                    lineHeight: '1.4',
                                    color: '#556358',
                                    display: 'flex',
                                    alignItems: 'flex-start',
                                    gap: '5px'
                                }}>
                                    <span style={{ fontSize: '12px' }}>✍</span>
                                    <span>{ev.marginalNote}</span>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                    {/* End Spacer */}
                    <div style={{ flex: '0 0 24px', minWidth: '24px' }} />
                </div>
            </motion.section>

            {/* ─────────────────────────────────────────────────────────────
                9. MAKE IT HAPPEN IN JUST FOUR STEPS (Ref Screenshot 3 - media_1786656749498.png)
                   - Pinned sticky left heading while right steps scroll until section end
            ───────────────────────────────────────────────────────────── */}
            <motion.section 
                id="steps" 
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.1 }}
                variants={sectionReveal}
                style={SECTION_PAD}
            >
                <div style={CONTAINER}>
                    <div className="sticky-split-grid" style={{ alignItems: 'flex-start', gap: 'clamp(32px, 4vw, 56px)' }}>
                        
                        {/* Sticky Pinned Left Header */}
                        <motion.div 
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.15 }}
                            variants={fadeInLeft}
                            className="sticky-pinned-col reveal-fade-left" 
                            style={{ position: 'sticky', top: '100px' }}
                        >
                            <div className="star-badge" style={{ marginBottom: '14px' }}>
                                <span className="star-icon">★</span> STEPS
                            </div>
                            <h2 style={{
                                fontFamily: 'var(--font-heading)',
                                fontSize: 'clamp(34px, 4.5vw, 52px)',
                                fontWeight: '800',
                                color: '#121613',
                                letterSpacing: '-0.035em',
                                lineHeight: 1.1,
                                marginBottom: '24px'
                            }}>
                                Make it happen in <br />just <span className="text-marker-2">four steps</span>
                            </h2>
                            <p style={{ fontSize: '15.5px', color: '#59655D', lineHeight: 1.7, marginBottom: '32px', maxWidth: '420px' }}>
                                We’ve made the entire process smooth and hassle-free. Our team guides you through every step from booking to arrival — just show up ready for waves & peaks.
                            </p>
                        </motion.div>

                        {/* Scrolling Right Steps List */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            {FOUR_STEPS.map((step, idx) => (
                                <motion.div 
                                    key={idx} 
                                    variants={cardReveal}
                                    initial="hidden"
                                    whileInView="visible"
                                    viewport={{ once: true, amount: 0.15 }}
                                    className={`hover-lift reveal-fade-up reveal-delay-${idx + 1}`}
                                    style={{ 
                                        display: 'flex', 
                                        gap: '24px', 
                                        alignItems: 'flex-start',
                                        background: '#FFFFFF',
                                        border: '1px solid rgba(18, 22, 19, 0.08)',
                                        borderRadius: '24px',
                                        padding: '28px 28px',
                                        boxShadow: '0 4px 18px rgba(0, 0, 0, 0.02)'
                                    }}
                                >
                                    <div style={{
                                        width: '48px',
                                        height: '48px',
                                        borderRadius: '14px',
                                        background: '#121613',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '15px',
                                        fontWeight: '900',
                                        color: '#E5A93B',
                                        flexShrink: 0,
                                        boxShadow: '0 4px 14px rgba(18, 22, 19, 0.15)'
                                    }}>
                                        {step.num}
                                    </div>
                                    <div style={{ flex: 1, paddingTop: '2px' }}>
                                        <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '20px', fontWeight: '800', color: '#121613', marginBottom: '8px', lineHeight: 1.3 }}>
                                            {step.title}
                                        </h3>
                                        <p style={{ fontSize: '14px', color: '#59655D', lineHeight: 1.65, margin: 0 }}>
                                            {step.desc}
                                        </p>
                                    </div>
                                </motion.div>
                            ))}
                        </div>

                    </div>
                </div>
            </motion.section>
            {/* ─────────────────────────────────────────────────────────────
                9.5 KERALA WILDERNESS & CAMPSITES GALLERY (Interactive Lightbox)
            ───────────────────────────────────────────────────────────── */}
            <motion.section 
                id="kerala-wilderness" 
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-60px" }}
                variants={sectionReveal}
                className="wilderness-section-container"
                style={{ position: 'relative', padding: '110px clamp(20px, 4vw, 48px)', background: '#FFFFFF' }}
            >
                <div style={CONTAINER}>
                    <div className="wilderness-section-header" style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto 48px' }}>
                        <div className="star-badge" style={{ margin: '0 auto 12px' }}>
                            <span className="star-icon">★</span> KERALA WILDERNESS GRID
                        </div>
                        <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(30px, 4.5vw, 48px)', fontWeight: '800', color: '#121613', letterSpacing: '-0.035em', margin: '0 0 14px', lineHeight: 1.2 }}>
                            Verified Peaks, Glamping & Off-Road Hubs
                        </h2>
                        <p style={{ color: '#59655D', fontSize: '15px', margin: '0 auto 20px', maxWidth: '640px', lineHeight: 1.65 }}>
                            Tap any spot to preview full resolution 4K imagery, mountain coordinates, altitude ratings, and safety reports.
                        </p>
                        <a href="https://instagram.com/aanandham.go" target="_blank" rel="noopener noreferrer" className="action-arrow-btn" style={{ display: 'inline-flex', margin: '0 auto' }}>
                            <span>Follow @aanandham.go</span>
                            <div className="btn-arrow-circle"><Camera size={15} /></div>
                        </a>
                    </div>

                    <div 
                        ref={wildernessSliderRef}
                        onScroll={handleWildernessSliderScroll}
                        className="wilderness-cards-grid"
                    >
                        {KERALA_WILDERNESS_GALLERY.map((spot, idx) => (
                            <div
                                key={spot.id}
                                id={`wilderness-card-${idx}`}
                                onClick={() => setSelectedLightboxImg(spot)}
                                className="hover-lift card-img-zoom"
                                style={{
                                    borderRadius: '24px',
                                    overflow: 'hidden',
                                    border: '1px solid rgba(18, 22, 19, 0.08)',
                                    background: '#F8F9F5',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    position: 'relative'
                                }}
                            >
                                <div style={{ position: 'relative', height: '260px' }}>
                                    <img src={spot.img} alt={spot.name} loading="lazy" decoding="async" style={IMG_FILL} />
                                    <span style={{
                                        position: 'absolute',
                                        top: '16px',
                                        left: '16px',
                                        background: '#E5A93B',
                                        color: '#121613',
                                        fontSize: '11px',
                                        fontWeight: '800',
                                        padding: '4px 12px',
                                        borderRadius: '999px',
                                        boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                                    }}>
                                        {spot.altitude}
                                    </span>
                                    <span style={{
                                        position: 'absolute',
                                        top: '16px',
                                        right: '16px',
                                        background: 'rgba(0,0,0,0.6)',
                                        color: '#FFFFFF',
                                        fontSize: '11px',
                                        fontWeight: '700',
                                        padding: '4px 10px',
                                        borderRadius: '999px',
                                        backdropFilter: 'blur(6px)'
                                    }}>
                                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}><Search size={13} /> Click to Expand</span>
                                    </span>
                                </div>
                                <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                                    <span style={{ fontSize: '11px', fontWeight: '800', color: '#59655D', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>
                                        {spot.location}
                                    </span>
                                    <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '20px', fontWeight: '800', color: '#121613', marginBottom: '8px' }}>
                                        {spot.name}
                                    </h3>
                                    <p style={{ fontSize: '13.5px', color: '#59655D', lineHeight: 1.5, margin: 0 }}>
                                        {spot.category} · {spot.badge}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Mobile Slider Pagination Dots for Kerala Wilderness */}
                    <div className="mobile-slider-dots" style={{ marginTop: '20px' }}>
                        {KERALA_WILDERNESS_GALLERY.map((_, idx) => (
                            <button
                                key={idx}
                                onClick={() => {
                                    setActiveWildernessIdx(idx);
                                    const el = document.getElementById(`wilderness-card-${idx}`);
                                    el?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
                                }}
                                className={`slider-dot ${activeWildernessIdx === idx ? 'active' : ''}`}
                                aria-label={`Go to wilderness spot ${idx + 1}`}
                            />
                        ))}
                    </div>
                </div>
            </motion.section>

            {/* ─────────────────────────────────────────────────────────────
                10. TESTIMONIALS & VIDEO DIARIES (Ref Screenshot 5 - media_1786656749593.png)
            ───────────────────────────────────────────────────────────── */}
            <motion.section 
                id="stories" 
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.1 }}
                variants={sectionReveal}
                style={{ position: 'relative', padding: 'clamp(44px, 5.5vw, 68px) clamp(20px, 4vw, 48px)' }}
            >
                <div style={CONTAINER}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '28px' }}>
                        <div>
                            <div className="star-badge">
                                <span className="star-icon">★</span> TESTIMONIALS
                            </div>
                            <h2 style={{
                                fontFamily: 'var(--font-heading)',
                                fontSize: 'clamp(28px, 3.8vw, 42px)',
                                fontWeight: '800',
                                color: '#121613',
                                letterSpacing: '-0.035em',
                                margin: '0 0 6px'
                            }}>
                                Read the stories from <span style={{ color: '#8E9B92' }}>past campers</span>
                            </h2>
                            <p style={{ color: '#59655D', fontSize: '14px', margin: 0 }}>
                                A glimpse into life at our high-altitude basecamp
                            </p>
                        </div>

                        {/* Carousel Navigation Buttons */}
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button 
                                onClick={prevTestimonial} 
                                aria-label="Previous testimonial"
                                style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#FFFFFF', border: '1px solid rgba(18, 22, 19, 0.1)', color: '#121613', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' }}
                            >
                                <ChevronLeft size={13} />
                            </button>
                            <button 
                                onClick={nextTestimonial} 
                                aria-label="Next testimonial"
                                style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#FFFFFF', border: '1px solid rgba(18, 22, 19, 0.1)', color: '#121613', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' }}
                            >
                                <ChevronRight size={13} />
                            </button>
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: '24px', alignItems: 'stretch' }}>
                        
                        {/* Authentic Real Polaroid Photo Card */}
                        <div 
                            onClick={() => setIsVideoModalOpen(true)} 
                            className="vintage-polaroid-frame reveal-zoom"
                            role="button"
                            tabIndex={0}
                            aria-label="Play Kolukkumalai Sunrise Camper Video"
                            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setIsVideoModalOpen(true); }}
                        >
                            {/* Washi Tape Scrap on Top */}
                            <div className="polaroid-tape" />

                            {/* Sharp Authentic Photo Cutout */}
                            <div className="polaroid-inner-photo">
                                <img 
                                    src="/images/acoustic-campfires-bbq.jpg" 
                                    alt="Aanandham Wilderness Campfire" 
                                    loading="lazy"
                                    decoding="async"
                                    style={IMG_FILL} 
                                />
                                
                                {/* Subtle Vignette Gradient */}
                                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(14, 24, 17, 0.65) 0%, transparent 55%)' }} />

                                {/* Video Play Button */}
                                <div style={{
                                    position: 'absolute',
                                    top: '50%',
                                    left: '50%',
                                    transform: 'translate(-50%, -50%)',
                                    width: '58px',
                                    height: '58px',
                                    borderRadius: '50%',
                                    background: 'rgba(255, 255, 255, 0.95)',
                                    color: '#121613',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    boxShadow: '0 4px 18px rgba(0, 0, 0, 0.12)',
                                    backdropFilter: 'blur(8px)'
                                }}>
                                    <Play size={16} style={{ marginLeft: '3px' }} />
                                </div>

                                {/* Top Live Badge */}
                                <div style={{ position: 'absolute', top: '12px', left: '12px' }}>
                                    <span style={{ background: '#E5A93B', color: '#121613', fontSize: '10.5px', fontWeight: '800', padding: '4px 10px', borderRadius: '999px' }}>
                                        ✦ Live Camp Cam
                                    </span>
                                </div>

                                {/* Polaroid Bottom Timestamp Stamp */}
                                <div style={{ position: 'absolute', bottom: '10px', left: '12px' }}>
                                    <span style={{ background: 'rgba(18, 22, 19, 0.85)', color: '#D5ED55', fontSize: '10px', fontWeight: '800', padding: '3px 8px', borderRadius: '2px', letterSpacing: '0.5px' }}>
                                        REC ● CAMP CAM #04
                                    </span>
                                </div>
                            </div>

                            {/* Authentic Polaroid Wide Bottom Chin */}
                            <div className="polaroid-chin-text">
                                <div>
                                    <div style={{ fontSize: '14px', fontWeight: '800', color: '#121613', letterSpacing: '-0.01em' }}>
                                        Kolukkumalai Sunrise & Campfire
                                    </div>
                                    <div style={{ fontSize: '11.5px', color: '#7E8B82', marginTop: '3px', fontWeight: '600' }}>
                                        Batch #42 · Suryanelli Ridge (7,900 FT)
                                    </div>
                                </div>
                                <span style={{ fontSize: '11px', fontWeight: '800', color: '#121613', background: '#EFECE6', padding: '5px 12px', borderRadius: '999px' }}>
                                    Play Video →
                                </span>
                            </div>
                        </div>

                        {/* Real Notebook Paper Review Sheets */}
                        {(() => {
                            const list = testimonials.length > 0 ? testimonials : TESTIMONIALS;
                            const pair = [list[testimonialIdx % list.length], list[(testimonialIdx + 1) % list.length]];
                            return pair.map((t, idx) => (
                            <motion.div 
                                key={`testimonial-card-${t.id}-${testimonialIdx}-${idx}`} 
                                initial={{ opacity: 0, y: 16 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -16 }}
                                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                                className={`notebook-review-card reveal-fade-up reveal-delay-${idx + 1}`}
                                style={{
                                    transform: idx === 0 ? 'rotate(-0.8deg)' : 'rotate(0.8deg)'
                                }}
                            >
                                {/* Top Notebook Binder Punch Holes */}
                                <div className="notebook-binder-holes">
                                    <div className="notebook-binder-hole" />
                                    <div className="notebook-binder-hole" />
                                    <div className="notebook-binder-hole" />
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', marginTop: '6px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <img 
                                            src={t.avatar} 
                                            alt={t.author} 
                                            loading="lazy"
                                            decoding="async"
                                            style={{ width: '44px', height: '44px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #FFFFFF', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }} 
                                        />
                                        <div>
                                            <div style={{ fontFamily: 'var(--font-heading)', fontSize: '16px', fontWeight: '800', color: '#121613', lineHeight: 1.2 }}>
                                                {t.author}
                                            </div>
                                            <div style={{ fontSize: '11.5px', color: '#8E9B92', fontWeight: '600' }}>
                                                {t.batchDate}
                                            </div>
                                            {t.instagram ? (
                                                <a
                                                    href={`https://instagram.com/${encodeURIComponent(String(t.instagram).replace(/^@/, ''))}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    style={{ fontSize: '11.5px', color: '#0B5CAD', fontWeight: '700', textDecoration: 'none' }}
                                                >
                                                    @{String(t.instagram).replace(/^@/, '')}
                                                </a>
                                            ) : null}
                                        </div>
                                    </div>

                                    <span style={{ 
                                        background: '#EAE6DC', 
                                        border: '1px solid rgba(0, 0, 0, 0.08)', 
                                        color: '#3E4942', 
                                        fontSize: '11px', 
                                        fontWeight: '800', 
                                        padding: '4px 12px', 
                                        borderRadius: '4px',
                                        letterSpacing: '0.3px',
                                        textTransform: 'uppercase'
                                    }}>
                                        {t.campBadge}
                                    </span>
                                </div>

                                <div style={{ fontSize: '28px', color: '#C89228', lineHeight: 1, marginBottom: '8px', fontWeight: '900', opacity: 0.8 }}>
                                    “
                                </div>

                                <p style={{ 
                                    fontSize: '14.5px', 
                                    color: '#1E2520', 
                                    lineHeight: '28px', /* Matches ruled notebook line height */
                                    marginBottom: '20px', 
                                    flex: 1, 
                                    fontWeight: '500',
                                    fontStyle: 'normal'
                                }}>
                                    {t.quote}
                                </p>

                                <div style={{ marginTop: 'auto', paddingTop: '12px', borderTop: '1px dashed rgba(0, 0, 0, 0.12)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: '11px', color: '#8E9B92', fontWeight: '700', letterSpacing: '0.5px' }}>
                                        VERIFIED CAMPER LOGBOOK
                                    </span>
                                    <span style={{ color: '#E5A93B', fontSize: '13px' }}>
                                        ★★★★★
                                    </span>
                                </div>
                            </motion.div>
                        ));
                        })()}
                    </div>
                </div>
            </motion.section>

            {/* ─────────────────────────────────────────────────────────────
                11. ORGANIC CURVED NATURE CTA BANNER WITH SCROLL-DRIVEN ZOOM
            ───────────────────────────────────────────────────────────── */}
            <CtaParallaxBanner 
                onOpenBooking={handleOpenBooking} 
                defaultPackage={INITIAL_ALL_CAMPS[0]} 
            />

            {/* ─────────────────────────────────────────────────────────────
                12. FREQUENTLY ASKED QUESTIONS (Ref Screenshot 2 - media_1786656749472.png)
                   - Pinned sticky left contact card while right FAQ questions scroll until section end
            ───────────────────────────────────────────────────────────── */}
            <motion.section 
                id="faq" 
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.1 }}
                variants={sectionReveal}
                style={SECTION_PAD}
            >
                <div style={CONTAINER}>
                    
                    <div style={{ marginBottom: '60px' }}>
                        <div className="star-badge">
                            <span className="star-icon">★</span> FAQ
                        </div>
                        <h2 style={{
                            fontFamily: 'var(--font-heading)',
                            fontSize: 'clamp(34px, 5vw, 52px)',
                            fontWeight: '800',
                            color: '#121613',
                            letterSpacing: '-0.035em'
                        }}>
                            Frequently <br />Asked Questions
                        </h2>
                    </div>

                    <div className="sticky-split-grid">
                        
                        {/* Sticky Pinned Left Floating Card */}
                        <motion.div 
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.15 }}
                            variants={fadeInLeft}
                            className="hover-lift sticky-pinned-col faq-help-card reveal-fade-left" 
                            style={{ 
                                background: '#FFFFFF', 
                                border: '1px solid rgba(18, 22, 19, 0.08)', 
                                borderRadius: '24px', 
                                boxShadow: '0 8px 30px rgba(0, 0, 0, 0.03)',
                                boxSizing: 'border-box'
                            }}
                        >
                            <div style={{ 
                                width: '48px', 
                                height: '48px', 
                                borderRadius: '14px', 
                                background: 'rgba(213, 237, 85, 0.25)', 
                                border: '1px solid rgba(18, 22, 19, 0.06)', 
                                display: 'flex', 
                                alignItems: 'center', 
                                justifyContent: 'center', 
                                fontSize: '22px', 
                                marginBottom: '20px' 
                            }}>
                                <MessageCircle size={22} strokeWidth={2.2} />
                            </div>
                            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '22px', fontWeight: '800', color: '#121613', marginBottom: '10px' }}>
                                Still have questions?
                            </h3>
                            <p style={{ fontSize: '14px', color: '#59655D', lineHeight: 1.65, marginBottom: '28px' }}>
                                Whether it’s about the program, accommodation, or anything in between – we’re happy to help.
                            </p>
                            <Link
                                href="/contact"
                                className="action-arrow-btn-dark"
                                style={{ width: '100%', maxWidth: '100%', boxSizing: 'border-box' }}
                            >
                                <span>Contact Us</span>
                                <div className="btn-arrow-circle">
                                    →
                                </div>
                            </Link>
                        </motion.div>

                        {/* Scrolling Right Accordions 01-06 */}
                        <motion.div 
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.15 }}
                            variants={fadeInRight}
                            className="reveal-fade-right"
                            style={{ display: 'flex', flexDirection: 'column' }}
                        >
                            {FAQ_DATA.map((faq, index) => {
                                const isOpen = activeFaq === index;
                                return (
                                    <div key={faq.id} style={{ borderBottom: '1px solid rgba(18, 22, 19, 0.1)', padding: '24px 0' }}>
                                        <button onClick={() => setActiveFaq(isOpen ? -1 : index)} style={{ width: '100%', background: 'transparent', border: 'none', textAlign: 'left', cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '20px' }}>
                                            <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
                                                <span style={{ fontSize: '13px', fontWeight: '800', color: '#8E9B92', marginTop: '2px' }}>{faq.num}</span>
                                                <span style={{ fontFamily: 'var(--font-heading)', fontSize: '19px', fontWeight: '700', color: '#121613', lineHeight: 1.4 }}>{faq.question}</span>
                                            </div>
                                            <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#F1F3EC', color: '#121613', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                                <ChevronDown size={11} style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.3s ease' }} />
                                            </div>
                                        </button>
                                        <AnimatePresence initial={false}>
                                            {isOpen && (
                                                <motion.div 
                                                    initial={{ opacity: 0, height: 0 }}
                                                    animate={{ opacity: 1, height: 'auto' }}
                                                    exit={{ opacity: 0, height: 0 }}
                                                    transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                                                    style={{ overflow: 'hidden' }}
                                                >
                                                    <div style={{ padding: '16px 0 0 38px' }}>
                                                        <p style={{ fontSize: '15px', color: '#59655D', lineHeight: 1.65, margin: 0 }}>{faq.answer}</p>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                );
                            })}
                        </motion.div>
                    </div>
                </div>
            </motion.section>

            {/* ─────────────────────────────────────────────────────────────
                INSTAGRAM WILDERNESS DIARIES SHOWCASE (@aanandham.go)
            ───────────────────────────────────────────────────────────── */}
            <section 
                className="insta-section-container"
                style={{
                    background: '#0B150E',
                    position: 'relative',
                    borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                    width: '100%'
                }}
            >
                <div style={{ maxWidth: '1440px', margin: '0 auto', position: 'relative', zIndex: 2, width: '100%' }}>
                    <style dangerouslySetInnerHTML={{__html: `
                        .insta-section-container {
                            padding: 90px clamp(20px, 4vw, 48px);
                        }
                        .insta-section-header {
                            display: flex;
                            flex-direction: row;
                            align-items: flex-end;
                            justify-content: space-between;
                            flex-wrap: wrap;
                            gap: 24px;
                            margin-bottom: 36px;
                            width: 100%;
                        }
                        .insta-stories-grid {
                            display: grid;
                            grid-template-columns: repeat(auto-fill, minmax(clamp(180px, 18vw, 230px), 1fr));
                            gap: 18px;
                            width: 100%;
                        }
                        .insta-story-card {
                            position: relative;
                            border-radius: 14px;
                            overflow: hidden;
                            aspect-ratio: 4 / 5;
                            display: block;
                            text-decoration: none;
                            background: #000;
                            transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.4s ease;
                        }
                        .insta-story-card:hover {
                            transform: translateY(-4px);
                            box-shadow: 0 16px 32px rgba(0, 0, 0, 0.6);
                        }
                        .insta-story-card .story-card-img {
                            width: 100%;
                            height: 100%;
                            object-fit: cover;
                            display: block;
                            transition: transform 0.8s cubic-bezier(0.16, 1, 0.3, 1);
                        }
                        .insta-story-card:hover .story-card-img {
                            transform: scale(1.05);
                        }
                        .insta-story-card .story-card-overlay {
                            position: absolute;
                            inset: 0;
                            background: linear-gradient(to top, rgba(0, 0, 0, 0.9) 0%, rgba(0, 0, 0, 0.4) 40%, rgba(0, 0, 0, 0) 100%);
                            display: flex;
                            flex-direction: column;
                            justify-content: flex-end;
                            padding: 22px;
                            color: #FFFFFF;
                        }
                        .insta-brand-button {
                            display: inline-flex;
                            align-items: center;
                            gap: 10px;
                            background: linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%);
                            color: #FFFFFF !important;
                            padding: 12px 28px;
                            border-radius: 100px;
                            text-decoration: none;
                            box-shadow: 0 4px 15px rgba(220, 39, 67, 0.3);
                            transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
                        }
                        .insta-brand-button:hover {
                            transform: translateY(-3px) scale(1.02);
                            box-shadow: 0 8px 25px rgba(220, 39, 67, 0.5);
                        }
                        @media (max-width: 768px) {
                            .insta-section-container {
                                padding: 70px 0 50px !important;
                            }
                            .insta-section-header {
                                padding: 0 20px !important;
                                margin-bottom: 24px !important;
                            }
                            .insta-stories-grid {
                                display: flex !important;
                                overflow-x: auto !important;
                                scroll-snap-type: x mandatory !important;
                                scroll-behavior: smooth !important;
                                -webkit-overflow-scrolling: touch !important;
                                gap: 16px !important;
                                padding: 12px calc((100vw - min(80vw, 290px)) / 2) 28px !important;
                                scroll-padding: 0 calc((100vw - min(80vw, 290px)) / 2) !important;
                                scrollbar-width: none !important;
                                margin: 0 !important;
                                width: 100% !important;
                                max-width: 100% !important;
                                box-sizing: border-box !important;
                            }
                            .insta-stories-grid::-webkit-scrollbar {
                                display: none !important;
                            }
                            .insta-stories-grid .insta-story-card {
                                flex: 0 0 min(80vw, 290px) !important;
                                width: min(80vw, 290px) !important;
                                max-width: 290px !important;
                                min-width: 240px !important;
                                scroll-snap-align: center !important;
                                scroll-snap-stop: always !important;
                                margin: 0 !important;
                            }
                        }
                    `}} />
                    {/* Clean Header Strip */}
                    <div className="insta-section-header">
                        <div>
                            <span style={{ fontSize: '12px', fontWeight: '800', letterSpacing: '1.5px', color: '#E5A93B', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>
                                LIVE DISPATCHES · @AANANDHAM.GO
                            </span>
                            <h2 style={{
                                fontFamily: 'var(--font-heading)',
                                fontSize: 'clamp(28px, 3.6vw, 44px)',
                                fontWeight: '800',
                                color: '#FFFFFF',
                                margin: '0 0 10px 0',
                                letterSpacing: '-0.02em'
                            }}>
                                The Wilderness Diaries
                            </h2>
                            <p style={{ fontSize: '15px', color: '#A2B6A6', margin: 0, maxWidth: '580px', lineHeight: 1.6 }}>
                                Catch unscripted 4x4 cloud summits, night campfires, and ridge sunrises from Kerala Western Ghats.
                            </p>
                        </div>

                        <a
                            href="https://www.instagram.com/aanandham.go/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="insta-brand-button"
                        >
                            <InstagramIcon size={20} />
                            <span style={{ fontFamily: 'system-ui, -apple-system, sans-serif', fontSize: '15px' }}>Instagram</span>
                        </a>
                    </div>

                    {/* Responsive Story Grid (Desktop: Grid, Mobile: Smooth Centered Carousel) */}
                    <div className="insta-stories-grid">
                        {instaPosts.map((story, idx) => (
                            <a
                                key={story.id || idx}
                                href={story.permalink || 'https://www.instagram.com/aanandham.go/'}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="insta-story-card"
                            >
                                <img
                                    src={story.media_url || story.img}
                                    alt={story.title}
                                    className="story-card-img"
                                    loading="lazy" 
                                    decoding="async"
                                />
                                <div className="story-card-overlay">
                                    <div style={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '6px'
                                    }}>
                                        <span style={{
                                            fontSize: '10px',
                                            fontWeight: '700',
                                            letterSpacing: '1px',
                                            color: '#E5A93B',
                                            textTransform: 'uppercase'
                                        }}>
                                            {story.tag}
                                        </span>
                                        <h3 style={{
                                            fontFamily: 'var(--font-heading)',
                                            fontSize: '16px',
                                            fontWeight: '700',
                                            color: '#FFFFFF',
                                            margin: 0,
                                            lineHeight: 1.2
                                        }}>
                                            {story.title}
                                        </h3>
                                        <p style={{
                                            fontSize: '12px',
                                            color: 'rgba(255, 255, 255, 0.7)',
                                            margin: 0,
                                            lineHeight: 1.4
                                        }}>
                                            {story.subtitle}
                                        </p>
                                    </div>
                                </div>
                            </a>
                        ))}
                    </div>
                </div>
            </section>

            </main>

            {/* ─────────────────────────────────────────────────────────────
                13. DEEP FOREST GREEN FOOTER (Ref Screenshot 2 Batch 3 - media_1786657185483.png)
                   - Interactive lighting & directional ↗ arrows
                   - Smooth watermark light-up
            ───────────────────────────────────────────────────────────── */}
            {/* 13. REUSABLE FOOTER */}
            <Footer />

            {/* ─────────────────────────────────────────────────────────────
                MODALS (Real Video, Gallery Lightbox & Booking Engine)
            ───────────────────────────────────────────────────────────── */}

            {/* ─────────────────────────────────────────────────────────────
                MODALS (Real Video, Gallery Lightbox & Booking Engine)
            ───────────────────────────────────────────────────────────── */}
            
            {/* 1. Real 4K Mountain Expedition Video Modal */}
            <AnimatePresence>
                {isVideoModalOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        role="dialog"
                        aria-modal="true"
                        aria-label="Aanandham Wilderness Video Player"
                        style={{
                            position: 'fixed',
                            inset: 0,
                            zIndex: 9999,
                            background: 'rgba(0, 0, 0, 0.94)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '24px'
                        }}
                    >
                        <motion.div
                            initial={{ scale: 0.95, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.95 }}
                            style={{
                                width: '100%',
                                maxWidth: '860px',
                                background: '#0A0D0B',
                                border: '1px solid rgba(255, 255, 255, 0.2)',
                                borderRadius: '28px',
                                overflow: 'hidden',
                                position: 'relative',
                                boxShadow: '0 25px 80px rgba(0,0,0,0.5)'
                            }}
                        >
                            <button
                                onClick={() => setIsVideoModalOpen(false)}
                                aria-label="Close video player"
                                className="modal-close-btn"
                                style={{
                                    position: 'absolute',
                                    top: '16px',
                                    right: '16px',
                                    zIndex: 10
                                }}
                            >
                                ✕
                            </button>
                            <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, overflow: 'hidden' }}>
                                <iframe
                                    src="https://www.youtube-nocookie.com/embed/1s-P5_Lq0pI?autoplay=1"
                                    title="Aanandham Wilderness Camp Video Diaries"
                                    style={{
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        width: '100%',
                                        height: '100%',
                                        border: 0
                                    }}
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                />
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* 2. Fullscreen Kerala Wilderness Lightbox Modal */}
            <AnimatePresence>
                {selectedLightboxImg && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        role="dialog"
                        aria-modal="true"
                        aria-label={selectedLightboxImg.name}
                        onClick={() => setSelectedLightboxImg(null)}
                        style={{
                            position: 'fixed',
                            inset: 0,
                            zIndex: 9999,
                            background: 'rgba(0, 0, 0, 0.95)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '24px'
                        }}
                    >
                        <motion.div
                            initial={{ scale: 0.92, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.92 }}
                            onClick={(e) => e.stopPropagation()}
                            style={{
                                width: '100%',
                                maxWidth: '920px',
                                background: '#101E13',
                                border: '1px solid rgba(255, 255, 255, 0.15)',
                                borderRadius: '32px',
                                overflow: 'hidden',
                                position: 'relative',
                                boxShadow: '0 30px 90px rgba(0, 0, 0, 0.6)',
                                color: '#FFFFFF'
                            }}
                        >
                            <button
                                onClick={() => setSelectedLightboxImg(null)}
                                aria-label="Close image preview"
                                className="modal-close-btn"
                                style={{
                                    position: 'absolute',
                                    top: '20px',
                                    right: '20px',
                                    zIndex: 10
                                }}
                            >
                                ✕
                            </button>

                            <div style={{ height: '480px', position: 'relative', overflow: 'hidden' }}>
                                <img
                                    src={selectedLightboxImg.img}
                                    alt={selectedLightboxImg.name}
                                    style={IMG_FILL}
                                 loading="lazy" decoding="async"/>
                                <div style={{
                                    position: 'absolute',
                                    bottom: 0,
                                    left: 0,
                                    right: 0,
                                    background: 'linear-gradient(0deg, #101E13 0%, rgba(16, 30, 19, 0) 100%)',
                                    height: '140px'
                                }} />
                            </div>

                            <div style={{ padding: '24px 32px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                                <div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                                        <span style={{ background: '#E5A93B', color: '#121613', fontSize: '11px', fontWeight: '800', padding: '3px 10px', borderRadius: '999px' }}>
                                            {selectedLightboxImg.altitude}
                                        </span>
                                        <span style={{ color: '#A2B6A6', fontSize: '13px', fontWeight: '600' }}>
                                            {selectedLightboxImg.location}
                                        </span>
                                    </div>
                                    <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '26px', fontWeight: '800', margin: 0, color: '#FFFFFF' }}>
                                        {selectedLightboxImg.name}
                                    </h3>
                                </div>
                                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                    <Link
                                        href={`/camps/${(INITIAL_ALL_CAMPS.find(p => p.id === `pkg-${selectedLightboxImg.id}` || p.id.includes(selectedLightboxImg.id) || selectedLightboxImg.id.includes(p.id.replace('pkg-', ''))) || INITIAL_ALL_CAMPS[0]).id}`}
                                        onClick={() => setSelectedLightboxImg(null)}
                                        style={{
                                            padding: '12px 24px',
                                            borderRadius: '999px',
                                            background: 'rgba(255, 255, 255, 0.1)',
                                            border: '1px solid rgba(255, 255, 255, 0.25)',
                                            color: '#FFFFFF',
                                            fontSize: '13.5px',
                                            fontWeight: '700',
                                            textDecoration: 'none'
                                        }}
                                    >
                                        Explore Full Details →
                                    </Link>
                                    <button
                                        onClick={() => {
                                            const matchingPkg = INITIAL_ALL_CAMPS.find(p => 
                                                p.id === `pkg-${selectedLightboxImg.id}` ||
                                                p.id.includes(selectedLightboxImg.id) || 
                                                selectedLightboxImg.id.includes(p.id.replace('pkg-', '')) ||
                                                p.title.toLowerCase().includes(selectedLightboxImg.name.toLowerCase().split(' ')[0])
                                            ) || INITIAL_ALL_CAMPS[0];
                                            setSelectedLightboxImg(null);
                                            handleOpenBooking(matchingPkg);
                                        }}
                                        className="btn-lime"
                                        style={{ padding: '12px 28px', fontSize: '14px', fontWeight: '800' }}
                                    >
                                        Book This Campsite →
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* 3. Interactive Full Booking Engine Modal */}
            <BookingEngineModal
                isOpen={isBookingModalOpen}
                onClose={() => setIsBookingModalOpen(false)}
                initialPackage={selectedPackage}
            />

            {/* Floating Toast Notification */}
            <AnimatePresence>
                {toastMessage && (
                    <div style={{
                        position: 'fixed',
                        bottom: '32px',
                        left: 0,
                        right: 0,
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        pointerEvents: 'none',
                        zIndex: 100000,
                        padding: '0 16px'
                    }}>
                        <motion.div
                            initial={{ opacity: 0, y: 30, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 20, scale: 0.95 }}
                            transition={{ duration: 0.22 }}
                            style={{
                                pointerEvents: 'auto',
                                background: '#121613',
                                color: '#FFFFFF',
                                padding: '12px 24px',
                                borderRadius: '999px',
                                boxShadow: '0 12px 36px rgba(0,0,0,0.5)',
                                fontSize: '13.5px',
                                fontWeight: '700',
                                border: '1px solid rgba(213, 237, 85, 0.4)',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '10px'
                            }}
                        >
                            <span>{toastMessage}</span>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            </div>
        </MotionConfig>
    );
}
