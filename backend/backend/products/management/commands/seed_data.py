"""
Management command to seed the database with sample data for development.
Creates categories, products, and an admin user.
"""
import random
from decimal import Decimal
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from categories.models import Category
from products.models import Product

User = get_user_model()

CATEGORIES = [
    {
        'name': 'Electronics',
        'description': 'Smartphones, laptops, tablets, and electronic gadgets',
    },
    {
        'name': 'Clothing',
        'description': 'Men and women fashion, apparel, and accessories',
    },
    {
        'name': 'Home & Kitchen',
        'description': 'Furniture, kitchen appliances, and home decor',
    },
    {
        'name': 'Books',
        'description': 'Fiction, non-fiction, educational, and more',
    },
    {
        'name': 'Sports & Outdoors',
        'description': 'Fitness equipment, outdoor gear, and sportswear',
    },
    {
        'name': 'Beauty & Health',
        'description': 'Skincare, makeup, vitamins, and wellness products',
    },
]

PRODUCTS = [
    # Electronics
    {
        'name': 'Wireless Bluetooth Headphones Pro',
        'description': 'Premium wireless headphones with active noise cancellation, 40-hour battery life, and crystal-clear audio. Features Bluetooth 5.3, comfortable over-ear design, and built-in microphone for hands-free calls.',
        'price': Decimal('149.99'),
        'discount_price': Decimal('119.99'),
        'stock': 50,
        'category': 'Electronics',
        'featured': True,
    },
    {
        'name': 'Ultra-Slim Laptop 15"',
        'description': 'Powerful yet lightweight laptop with 15.6" Full HD display, Intel Core i7 processor, 16GB RAM, 512GB SSD. Perfect for work and entertainment with up to 12 hours battery life.',
        'price': Decimal('899.99'),
        'discount_price': Decimal('749.99'),
        'stock': 25,
        'category': 'Electronics',
        'featured': True,
    },
    {
        'name': 'Smart Watch Series X',
        'description': 'Advanced smartwatch with health monitoring, GPS tracking, heart rate sensor, and 7-day battery life. Water-resistant to 50m with always-on AMOLED display.',
        'price': Decimal('299.99'),
        'stock': 75,
        'category': 'Electronics',
        'featured': True,
    },
    {
        'name': 'Portable Bluetooth Speaker',
        'description': 'Compact waterproof speaker with 360-degree sound, 20-hour playtime, and rugged design. Perfect for outdoor adventures.',
        'price': Decimal('79.99'),
        'discount_price': Decimal('59.99'),
        'stock': 100,
        'category': 'Electronics',
    },
    {
        'name': 'Wireless Charging Pad',
        'description': 'Fast wireless charging pad compatible with all Qi-enabled devices. Sleek aluminum design with LED indicator and overcharge protection.',
        'price': Decimal('34.99'),
        'stock': 200,
        'category': 'Electronics',
    },
    # Clothing
    {
        'name': 'Classic Fit Premium T-Shirt',
        'description': 'Ultra-soft 100% organic cotton t-shirt with a modern classic fit. Available in multiple colors. Pre-shrunk fabric with reinforced seams for lasting comfort.',
        'price': Decimal('29.99'),
        'stock': 150,
        'category': 'Clothing',
    },
    {
        'name': 'Slim Fit Denim Jeans',
        'description': 'Premium stretch denim jeans with a modern slim fit. Features 5-pocket styling, zip fly, and comfortable stretch fabric that moves with you all day.',
        'price': Decimal('69.99'),
        'discount_price': Decimal('49.99'),
        'stock': 80,
        'category': 'Clothing',
        'featured': True,
    },
    {
        'name': 'Waterproof Hiking Jacket',
        'description': 'Lightweight, breathable waterproof jacket with sealed seams and adjustable hood. Packable design perfect for hiking and outdoor activities.',
        'price': Decimal('129.99'),
        'stock': 45,
        'category': 'Clothing',
    },
    {
        'name': 'Merino Wool Sweater',
        'description': 'Luxury merino wool pullover sweater with a relaxed fit. Temperature regulating, naturally odor-resistant, and incredibly soft against the skin.',
        'price': Decimal('89.99'),
        'discount_price': Decimal('69.99'),
        'stock': 60,
        'category': 'Clothing',
    },
    # Home & Kitchen
    {
        'name': 'Smart Coffee Maker',
        'description': 'WiFi-enabled programmable coffee maker with 12-cup capacity. Schedule brews from your phone, built-in grinder, and keep-warm function.',
        'price': Decimal('199.99'),
        'discount_price': Decimal('159.99'),
        'stock': 35,
        'category': 'Home & Kitchen',
        'featured': True,
    },
    {
        'name': 'Non-Stick Cookware Set (10 Piece)',
        'description': 'Professional-grade non-stick cookware set including pots, pans, and lids. PFOA-free ceramic coating, oven-safe up to 450°F, and dishwasher safe.',
        'price': Decimal('149.99'),
        'stock': 40,
        'category': 'Home & Kitchen',
    },
    {
        'name': 'Memory Foam Pillow (2 Pack)',
        'description': 'Cooling gel-infused memory foam pillows with adjustable loft. Hypoallergenic bamboo cover, CertiPUR-US certified foam for safe, comfortable sleep.',
        'price': Decimal('49.99'),
        'discount_price': Decimal('39.99'),
        'stock': 120,
        'category': 'Home & Kitchen',
    },
    # Books
    {
        'name': 'The Art of Clean Code',
        'description': 'A comprehensive guide to writing maintainable, elegant code. Covers design patterns, refactoring techniques, and best practices used by top software engineers.',
        'price': Decimal('34.99'),
        'stock': 200,
        'category': 'Books',
    },
    {
        'name': 'Modern Web Development Handbook',
        'description': 'Complete reference for full-stack web development covering React, Node.js, databases, and deployment. Includes hands-on projects and real-world examples.',
        'price': Decimal('44.99'),
        'discount_price': Decimal('34.99'),
        'stock': 150,
        'category': 'Books',
    },
    {
        'name': 'Mindful Leadership',
        'description': 'A transformative guide to leading with purpose and authenticity. Combines ancient wisdom with modern management principles for lasting impact.',
        'price': Decimal('24.99'),
        'stock': 100,
        'category': 'Books',
    },
    # Sports & Outdoors
    {
        'name': 'Premium Yoga Mat',
        'description': 'Extra thick 6mm eco-friendly yoga mat with alignment guide. Non-slip surface, moisture-resistant, includes carrying strap. Perfect for yoga and pilates.',
        'price': Decimal('39.99'),
        'stock': 90,
        'category': 'Sports & Outdoors',
    },
    {
        'name': 'Adjustable Dumbbell Set',
        'description': 'Space-saving adjustable dumbbells that replace 15 sets of weights. Quick-change mechanism adjusts from 5 to 52.5 lbs per dumbbell.',
        'price': Decimal('349.99'),
        'discount_price': Decimal('299.99'),
        'stock': 20,
        'category': 'Sports & Outdoors',
        'featured': True,
    },
    {
        'name': 'Insulated Water Bottle 32oz',
        'description': 'Triple-wall vacuum insulated stainless steel water bottle. Keeps drinks cold for 24 hours or hot for 12 hours. BPA-free, leak-proof lid.',
        'price': Decimal('29.99'),
        'stock': 200,
        'category': 'Sports & Outdoors',
    },
    # Beauty & Health
    {
        'name': 'Vitamin C Brightening Serum',
        'description': 'Concentrated 20% Vitamin C serum with hyaluronic acid and vitamin E. Brightens skin, reduces dark spots, and protects against environmental damage.',
        'price': Decimal('39.99'),
        'discount_price': Decimal('29.99'),
        'stock': 80,
        'category': 'Beauty & Health',
    },
    {
        'name': 'Natural Bamboo Toothbrush Set',
        'description': 'Eco-friendly bamboo toothbrush 4-pack with BPA-free nylon bristles. Biodegradable handles, individually numbered, with travel case included.',
        'price': Decimal('12.99'),
        'stock': 300,
        'category': 'Beauty & Health',
    },
]


class Command(BaseCommand):
    help = 'Seed the database with sample categories, products, and admin user'

    def add_arguments(self, parser):
        parser.add_argument(
            '--clear',
            action='store_true',
            help='Clear existing data before seeding',
        )

    def handle(self, *args, **options):
        if options['clear']:
            self.stdout.write('Clearing existing data...')
            Product.objects.all().delete()
            Category.objects.all().delete()

        # Create admin user
        admin_email = 'admin@luxemarket.com'
        if not User.objects.filter(username='admin').exists() and not User.objects.filter(email=admin_email).exists():
            admin = User.objects.create_user(
                username='admin',
                email=admin_email,
                password='admin123456',
                first_name='Admin',
                last_name='User',
                role='admin',
                is_staff=True,
                is_superuser=True,
            )
            self.stdout.write(self.style.SUCCESS(
                f'Created admin user: {admin_email} / password: admin123456'
            ))
        else:
            self.stdout.write(f'Admin user already exists (username=admin or email={admin_email})')

        # Create test customer
        customer_email = 'customer@luxemarket.com'
        if not User.objects.filter(username='customer').exists() and not User.objects.filter(email=customer_email).exists():
            User.objects.create_user(
                username='customer',
                email=customer_email,
                password='customer123456',
                first_name='John',
                last_name='Doe',
                role='customer',
                phone='+1234567890',
                address='123 Main Street',
                city='New York',
                postal_code='10001',
                country='United States',
            )
            self.stdout.write(self.style.SUCCESS(
                f'Created customer user: {customer_email} / password: customer123456'
            ))
        else:
            self.stdout.write(f'Customer user already exists (username=customer or email={customer_email})')

        # Create categories
        category_map = {}
        for cat_data in CATEGORIES:
            category, created = Category.objects.get_or_create(
                name=cat_data['name'],
                defaults={
                    'description': cat_data['description'],
                    'is_active': True,
                }
            )
            category_map[cat_data['name']] = category
            status = 'Created' if created else 'Already exists'
            self.stdout.write(f'  {status}: Category "{category.name}"')

        # Create products
        for prod_data in PRODUCTS:
            category = category_map.get(prod_data['category'])
            product, created = Product.objects.get_or_create(
                name=prod_data['name'],
                defaults={
                    'description': prod_data['description'],
                    'price': prod_data['price'],
                    'discount_price': prod_data.get('discount_price'),
                    'stock': prod_data['stock'],
                    'category': category,
                    'featured': prod_data.get('featured', False),
                    'is_active': True,
                }
            )
            status = 'Created' if created else 'Already exists'
            self.stdout.write(f'  {status}: Product "{product.name}"')

        self.stdout.write(self.style.SUCCESS(
            f'\nSeeding complete! '
            f'{Category.objects.count()} categories, '
            f'{Product.objects.count()} products, '
            f'{User.objects.count()} users'
        ))
