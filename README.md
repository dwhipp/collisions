# Gravity and Collisions

The starting point is the code from Day 9's Bravia Balls simulation -- except that the code
uses p5.Vector objects to represent the positions and velocities.

In the code-along we'll add two types of interactions between these balls: first, Newtonian gravity
will attact each ball to all the others; then, second, we'll add a strong repulsive force that
implements elastic collisions for balls that are touching.

In solution_3d I extend the vectors to be 3d; and make some small corrections to the
"draw" function to implement basic perspective (though not complete).

Finally solution_3d_webgl uses webgl to draw the scene properly in 3d, using textured spheres. Also,
it adds torque to collisions so that spin is transfered from one ball to another during colliions