/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@enjoy-ml/ml-core', '@enjoy-ml/simulation-engine', '@enjoy-ml/visualization', '@enjoy-ml/animation-engine', '@enjoy-ml/ui'],
  webpack: (config) => {
    config.resolve.alias['@'] = require('path').join(__dirname, 'app')
    config.resolve.alias['@components'] = require('path').join(__dirname, 'components')
    config.resolve.alias['@lib'] = require('path').join(__dirname, 'lib')
    return config
  },
}

module.exports = nextConfig
