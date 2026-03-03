import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const brands = [
  // Frame brands
  { name: 'Enve', slug: 'enve', category: 'frames', description: 'Premium carbon fiber frames, forks, and components. The pinnacle of road and gravel performance.', websiteUrl: 'https://www.enve.com' },
  { name: 'Surly', slug: 'surly', category: 'frames', description: 'Steel frames for adventure, touring, and everyday riding. Built tough and designed to last.', websiteUrl: 'https://surlybikes.com' },
  { name: 'Mosaic', slug: 'mosaic', category: 'frames', description: 'Custom titanium and steel frames, handmade in Boulder, CO. Bespoke geometry for every rider.', websiteUrl: 'https://www.mosaicbikes.com' },
  { name: 'Forbidden', slug: 'forbidden', category: 'frames', description: 'High-performance mountain bike frames with innovative suspension technology.', websiteUrl: 'https://www.forbiddenbike.com' },
  { name: 'Allied Cycle Works', slug: 'allied', category: 'frames', description: 'American-made carbon frames built in Bentonville, AR. Road, gravel, and mountain.', websiteUrl: 'https://alliedcycleworks.com' },
  // Component brands
  { name: 'Chris King', slug: 'chris-king', category: 'components', description: 'Precision-engineered headsets, hubs, and bottom brackets. Made in Portland, OR.', websiteUrl: 'https://www.chrisking.com' },
  { name: 'White Industries', slug: 'white-industries', category: 'components', description: 'American-made cranksets, bottom brackets, hubs, and freewheels. Rider-owned.', websiteUrl: 'https://www.whiteind.com' },
  { name: 'Cane Creek', slug: 'cane-creek', category: 'components', description: 'Headsets, bottom brackets, and suspension components. Made in Fletcher, NC.', websiteUrl: 'https://www.canecreek.com' },
  { name: 'One Up Components', slug: 'one-up', category: 'components', description: 'Innovative mountain bike components focused on performance and simplicity.', websiteUrl: 'https://www.oneupcomponents.com' },
  { name: 'Silca', slug: 'silca', category: 'accessories', description: 'Premium pumps, tools, and accessories. Tradition meets performance.', websiteUrl: 'https://silca.cc' },
  // Wheel brands
  { name: 'DT Swiss', slug: 'dt-swiss', category: 'wheels', description: 'Swiss-precision wheels, hubs, and spokes. From XC to enduro, road to gravel.', websiteUrl: 'https://www.dtswiss.com' },
  { name: 'Industry Nine', slug: 'industry-nine', category: 'wheels', description: 'American-made wheels and hubs. Known for fast engagement and vibrant anodized colors.', websiteUrl: 'https://industrynine.com' },
]

const products = [
  // Enve frames
  { brandSlug: 'enve', name: 'Enve SES Road Frameset', slug: 'enve-ses-road', category: 'frame', subcategory: 'road', description: 'Aerodynamic road frameset designed for speed and efficiency.', priceMin: 4500, priceMax: 5200, weightGrams: 850, tags: '["road","race","aero","carbon"]' },
  { brandSlug: 'enve', name: 'Enve Melee Frameset', slug: 'enve-melee', category: 'frame', subcategory: 'road', description: 'All-road performance frameset balancing aero efficiency with ride comfort.', priceMin: 4200, priceMax: 4800, weightGrams: 920, tags: '["road","endurance","all-road","carbon"]' },
  { brandSlug: 'enve', name: 'Enve Gravel Frameset', slug: 'enve-gravel', category: 'frame', subcategory: 'gravel', description: 'Race-bred gravel frameset with tire clearance up to 50mm.', priceMin: 4000, priceMax: 4600, weightGrams: 990, tags: '["gravel","race","adventure","carbon"]' },
  // Allied frames
  { brandSlug: 'allied', name: 'Allied Able Frameset', slug: 'allied-able', category: 'frame', subcategory: 'gravel', description: 'American-made carbon gravel frameset. Adventure-ready with mounts for bags and racks.', priceMin: 2800, priceMax: 3200, weightGrams: 1050, tags: '["gravel","adventure","bikepacking","carbon"]' },
  { brandSlug: 'allied', name: 'Allied Echo Frameset', slug: 'allied-echo', category: 'frame', subcategory: 'road', description: 'Lightweight climbing machine with exceptional power transfer.', priceMin: 3200, priceMax: 3800, weightGrams: 780, tags: '["road","climbing","race","carbon"]' },
  // Surly frames
  { brandSlug: 'surly', name: 'Surly Midnight Special', slug: 'surly-midnight-special', category: 'frame', subcategory: 'road', description: 'Steel all-road frameset with wide tire clearance and classic geometry.', priceMin: 850, priceMax: 950, weightGrams: 1800, tags: '["road","all-road","steel","endurance"]' },
  { brandSlug: 'surly', name: 'Surly Straggler', slug: 'surly-straggler', category: 'frame', subcategory: 'gravel', description: 'Steel gravel/adventure frameset with racks and fender mounts.', priceMin: 950, priceMax: 1050, weightGrams: 1900, tags: '["gravel","adventure","bikepacking","steel","commute"]' },
  { brandSlug: 'surly', name: 'Surly Krampus', slug: 'surly-krampus', category: 'frame', subcategory: 'mountain', description: '29+ mountain bike frameset for trail and adventure riding.', priceMin: 750, priceMax: 850, weightGrams: 2100, tags: '["mountain","trail","adventure","steel","29+"]' },
  // Mosaic frames
  { brandSlug: 'mosaic', name: 'Mosaic GT-1 Road', slug: 'mosaic-gt1', category: 'frame', subcategory: 'road', description: 'Custom titanium road frameset with bespoke geometry. Lifetime guarantee.', priceMin: 4200, priceMax: 5500, weightGrams: 1050, tags: '["road","custom","titanium","endurance"]' },
  { brandSlug: 'mosaic', name: 'Mosaic GX-1 Gravel', slug: 'mosaic-gx1', category: 'frame', subcategory: 'gravel', description: 'Custom titanium gravel frameset. Adventure-ready with custom geometry fitting.', priceMin: 4500, priceMax: 5800, weightGrams: 1100, tags: '["gravel","custom","titanium","adventure"]' },
  // Forbidden frames
  { brandSlug: 'forbidden', name: 'Forbidden Druid V2', slug: 'forbidden-druid-v2', category: 'frame', subcategory: 'mountain', description: 'Dual suspension XC/trail mountain bike with 120mm of travel.', priceMin: 2800, priceMax: 3200, weightGrams: 1400, tags: '["mountain","xc","trail","carbon","full-suspension"]' },
  { brandSlug: 'forbidden', name: 'Forbidden Dreadnought', slug: 'forbidden-dreadnought', category: 'frame', subcategory: 'mountain', description: 'Enduro-oriented full suspension with 160mm travel.', priceMin: 3200, priceMax: 3800, weightGrams: 1650, tags: '["mountain","enduro","trail","carbon","full-suspension"]' },
  // Chris King components
  { brandSlug: 'chris-king', name: 'Chris King ThreadFit 30 BB', slug: 'ck-threadfit30', category: 'bb', description: 'Threaded bottom bracket with ceramic bearings. Threads directly into shell.', priceMin: 185, priceMax: 220, weightGrams: 95, tags: '["road","gravel","mountain","threaded"]' },
  { brandSlug: 'chris-king', name: 'Chris King InSet 7 Headset', slug: 'ck-inset7', category: 'headset', description: 'Integrated headset with 1-1/4" lower. Available in 40 colors.', priceMin: 165, priceMax: 185, weightGrams: 98, tags: '["road","gravel","mountain","integrated"]' },
  { brandSlug: 'chris-king', name: 'Chris King R45 Hub Set', slug: 'ck-r45-hubs', category: 'hubs', description: '45-point engagement road/gravel hub set with stainless internals.', priceMin: 580, priceMax: 680, weightGrams: 295, tags: '["road","gravel","centerlock","6-bolt"]' },
  // White Industries
  { brandSlug: 'white-industries', name: 'White Industries M30 Crankset', slug: 'wi-m30', category: 'crankset', description: 'American-made 30mm spindle crankset. Available in road, gravel, and mountain configurations.', priceMin: 385, priceMax: 485, weightGrams: 640, tags: '["road","gravel","mountain"]' },
  { brandSlug: 'white-industries', name: 'White Industries ENO Hub Set', slug: 'wi-eno-hubs', category: 'hubs', description: 'Precision road/gravel hubs with fast 72-point engagement.', priceMin: 390, priceMax: 490, weightGrams: 310, tags: '["road","gravel"]' },
  // Cane Creek
  { brandSlug: 'cane-creek', name: 'Cane Creek 40 Headset', slug: 'cc-40', category: 'headset', description: 'Classic external cup headset with ceramic bearings. Highly serviceable.', priceMin: 75, priceMax: 95, weightGrams: 112, tags: '["road","gravel","mountain","threadless"]' },
  { brandSlug: 'cane-creek', name: 'Cane Creek eeSilk+ Seatpost', slug: 'cc-eesilk-plus', category: 'seatpost', description: 'Inline carbon seatpost with elastomer compliance for road vibration damping.', priceMin: 195, priceMax: 225, weightGrams: 215, tags: '["road","gravel","carbon","compliance"]' },
  // One Up
  { brandSlug: 'one-up', name: 'OneUp EDC Pump', slug: 'oneup-edc-pump', category: 'accessories', description: 'Every Day Carry frame-mounted pump that stores inside the steerer tube.', priceMin: 55, priceMax: 65, weightGrams: 55, tags: '["mountain","gravel","road","tool"]' },
  { brandSlug: 'one-up', name: 'OneUp Carbon Handlebar', slug: 'oneup-carbon-bar', category: 'handlebar', description: 'Trail-optimized carbon handlebar with 35mm clamp diameter.', priceMin: 120, priceMax: 140, weightGrams: 195, tags: '["mountain","trail","carbon"]' },
  // Silca
  { brandSlug: 'silca', name: 'Silca SuperPista Ultimate Floor Pump', slug: 'silca-superpista', category: 'accessories', description: 'Heirloom quality floor pump with analog gauge. Made in Italy.', priceMin: 225, priceMax: 250, weightGrams: 1200, tags: '["road","gravel","mountain","pump"]' },
  { brandSlug: 'silca', name: 'Silca Tattico Bluetooth Mini Pump', slug: 'silca-tattico', category: 'accessories', description: 'Bluetooth-enabled mini pump with digital pressure readout.', priceMin: 95, priceMax: 110, weightGrams: 120, tags: '["road","gravel","mountain","pump","bluetooth"]' },
  // DT Swiss wheels
  { brandSlug: 'dt-swiss', name: 'DT Swiss ARC 1100 Dicut 50 Wheelset', slug: 'dt-arc-1100-50', category: 'wheels', subcategory: 'road', description: 'Aero carbon road wheelset with 50mm rim depth. 240 hub internals.', priceMin: 2800, priceMax: 3200, weightGrams: 1550, tags: '["road","aero","carbon","race"]' },
  { brandSlug: 'dt-swiss', name: 'DT Swiss GRC 1400 Spline 42 Wheelset', slug: 'dt-grc1400-42', category: 'wheels', subcategory: 'gravel', description: 'Carbon gravel wheelset. Wide internal rim for up to 47mm tires.', priceMin: 2200, priceMax: 2600, weightGrams: 1620, tags: '["gravel","carbon","adventure"]' },
  { brandSlug: 'dt-swiss', name: 'DT Swiss EX 1700 Spline MTB Wheelset', slug: 'dt-ex1700', category: 'wheels', subcategory: 'mountain', description: 'Aluminum enduro/trail wheelset. Tough and reliable for aggressive riding.', priceMin: 650, priceMax: 780, weightGrams: 1890, tags: '["mountain","enduro","trail","aluminum"]' },
  // Industry Nine
  { brandSlug: 'industry-nine', name: 'Industry Nine Ultra 235 Road Wheelset', slug: 'i9-ultra235', category: 'wheels', subcategory: 'road', description: '235-point engagement road wheelset. Anodized in 10 colors.', priceMin: 1800, priceMax: 2200, weightGrams: 1420, tags: '["road","gravel","fast-engagement"]' },
  { brandSlug: 'industry-nine', name: 'Industry Nine Hydra Wheelset', slug: 'i9-hydra', category: 'wheels', subcategory: 'mountain', description: '690-point engagement MTB wheelset. The fastest engagement in the industry.', priceMin: 1600, priceMax: 2000, weightGrams: 1650, tags: '["mountain","trail","enduro","fast-engagement"]' },
]

async function main() {
  console.log('🌱 Seeding database...')

  // Create brands
  for (const brand of brands) {
    await prisma.brand.upsert({
      where: { slug: brand.slug },
      update: {},
      create: brand,
    })
  }
  console.log(`✅ Created ${brands.length} brands`)

  // Create products
  for (const product of products) {
    const brand = await prisma.brand.findUnique({ where: { slug: product.brandSlug } })
    if (!brand) continue

    const { brandSlug, ...productData } = product
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: {},
      create: {
        ...productData,
        brandId: brand.id,
      },
    })
  }
  console.log(`✅ Created ${products.length} products`)

  // Create a default employee
  await prisma.employee.upsert({
    where: { email: 'admin@yourbikeshop.com' },
    update: {},
    create: {
      name: 'Shop Owner',
      email: 'admin@yourbikeshop.com',
      role: 'owner',
    },
  })
  console.log('✅ Created default employee')

  console.log('✨ Database seeded successfully!')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
