import type { ImageMetadata } from "astro";
import customSoftware from "@/assets/services/custom-software.jpg";
import mobileApps from "@/assets/services/mobile-apps.jpg";
import cloudServices from "@/assets/services/cloud-services.jpg";
import dataAnalytics from "@/assets/services/data-analytics.jpg";
import iot from "@/assets/services/iot.jpg";
import artificialIntelligence from "@/assets/services/artificial-intelligence.jpg";

export interface Service {
  id: string;
  name: string;
  description: string;
  image: ImageMetadata;
  alt: string;
  /** Where the photo came from. All are CC0 or Public Domain Mark. */
  credit: string;
}

export const services: Service[] = [
  {
    id: "custom-software",
    name: "Custom Software",
    description:
      "We craft tailored software solutions across web, desktop, and enterprise platforms, designed to fit your unique business needs.",
    image: customSoftware,
    alt: "Backlit laptop keyboard glowing in the dark",
    credit:
      "rawpixel (CC0): https://www.rawpixel.com/image/6035764/photo-image-light-public-domain-black",
  },
  {
    id: "mobile-apps",
    name: "Mobile Apps",
    description:
      "We create seamless mobile experiences for Android and iOS, optimized for performance, usability, and growth.",
    image: mobileApps,
    alt: "Close-up of a smartphone's camera module on a dark surface",
    credit:
      "Retro 56, StockSnap (CC0): https://stocksnap.io/photo/iphone-studio-EKVPRXZ2YS",
  },
  {
    id: "cloud-services",
    name: "Cloud Services",
    description:
      "Leverage secure, scalable cloud infrastructure to deploy, manage, and optimize your digital ecosystem with confidence.",
    image: cloudServices,
    alt: "Rows of server drive bays seen at an angle",
    credit:
      "comedy_nose, Flickr (Public Domain Mark): https://www.flickr.com/photos/23408922@N07/7048321621",
  },
  {
    id: "data-analytics",
    name: "Data Analytics",
    description:
      "Unlock insights from your data using modern analytics tools: track performance, predict trends, and make smarter decisions.",
    image: dataAnalytics,
    alt: "Strands of fiber optic cable with glowing red tips on a dark background",
    credit:
      "rawpixel (CC0): https://www.rawpixel.com/image/5966166/fiber-optics-close-up",
  },
  {
    id: "iot",
    name: "IoT",
    description:
      "Connect and automate smart devices with end-to-end IoT solutions, enabling real-time monitoring, control, and data collection.",
    image: iot,
    alt: "Macro shot of components on a dark circuit board",
    credit:
      "rawpixel (CC0): https://www.rawpixel.com/image/5920287/photo-image-background-public-domain-technology",
  },
  {
    id: "artificial-intelligence",
    name: "Artificial Intelligence",
    description:
      "Enhance your systems with AI-powered automation, predictive capabilities, and intelligent user experiences.",
    image: artificialIntelligence,
    alt: "Graphics processor chip held by tweezers against a black background",
    credit:
      "Fritzchens Fritz, Flickr (CC0): https://www.flickr.com/photos/130561288@N04/35468032003",
  },
];
