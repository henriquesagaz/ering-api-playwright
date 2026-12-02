import z = require('zod/v3');

export const AmmoSchema = z.object({
  id: z.string().min(1), // Id of the ammo item
  name: z.string().min(1), // Name of the ammo item
  image: z.string(), // Image URL of the ammo item
  type: z.string(), // Damage type of the ammo item
  passive: z.string(), // Passive effect caused by the ammo item. Example: Bleed, Poison, etc.
  attackPower: z.array( // How much damage the the projectile does in each category of damage.
    z.object({ 
      name: z.string().min(1),  // Example: { "name": "Phys", amount: 50 }
      amount: z.number() ,
    })
  ),
});
