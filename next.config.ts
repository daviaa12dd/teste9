import type { NextConfig } from "next";

// Skip env validation for now to allow running in Replit
// import "./lib/env";

const isDocker = process.env.IS_DOCKER === "true";
const isProd = process.env.NODE_ENV === "production";

const config: NextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [],
    unoptimized: !isDocker,
  },
  // Temporarily disable experimental features to fix module resolution
  // experimental: {
  //   ppr: true,
  //   reactCompiler: isProd,
  // },

  // Webpack aliases for Radix UI shims
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      '@radix-ui/react-accordion': require.resolve('./lib/shims/radix/accordion.tsx'),
      '@radix-ui/react-alert-dialog': require.resolve('./lib/shims/radix/generic.tsx'),
      '@radix-ui/react-avatar': require.resolve('./lib/shims/radix/avatar.tsx'),
      '@radix-ui/react-context-menu': require.resolve('./lib/shims/radix/generic.tsx'),
      '@radix-ui/react-dialog': require.resolve('./lib/shims/radix/dialog.tsx'),
      '@radix-ui/react-dropdown-menu': require.resolve('./lib/shims/radix/dropdown-menu.tsx'),
      '@radix-ui/react-navigation-menu': require.resolve('./lib/shims/radix/generic.tsx'),
      '@radix-ui/react-popover': require.resolve('./lib/shims/radix/popover.tsx'),
      '@radix-ui/react-scroll-area': require.resolve('./lib/shims/radix/generic.tsx'),
      '@radix-ui/react-separator': require.resolve('./lib/shims/radix/generic.tsx'),
      '@radix-ui/react-tooltip': require.resolve('./lib/shims/radix/generic.tsx'),
      '@radix-ui/react-select': require.resolve('./lib/shims/radix/select.tsx'),
      '@radix-ui/react-checkbox': require.resolve('./lib/shims/radix/checkbox.tsx'),
      '@radix-ui/react-slot': require.resolve('./lib/shims/radix/slot.tsx'),
      'react-resizable-panels': require.resolve('./lib/shims/react-resizable-panels.tsx'),
    };
    return config;
  },

  // Enable all hosts for Replit environment
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Frame-Options",
            value: "ALLOWALL",
          },
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
        ],
      },
    ];
  },

  output: isDocker ? "standalone" : undefined,
};

export default config;
