
/**
 * Animalcule
 * Nicole Tanev
 * 
 * Green and red organisms can be spawned. They can reproduce, eat, die and sometimes do unpredictable things. 
 * Referenced The Coding Train on Youtube, and my past prototypes */

"use strict";

// Array to hold all the bacteria objects
let bacteria = [];

// Array to hold all the hazard objects
let hazard = [];

/**
 * Create the canvas and the initial bacteria and hazard
 */
function setup() {

    createCanvas(600, 600); // Set canvas size

    //pushes one bacteria to the array
    bacteria.push(new Bacteria(100, 100, 10, 0.05));

    //pushes one hazard to the array
    hazard.push(new Hazard(200, 200, 50, 1, 1, 200));

}

/**
 * Draw background, loop hazards and bacteria, splice dead hazards and bacteria, check for collsion between hazards
 */
function draw() {
    background(255);

    console.log(bacteria.length);


    // Loop through each hazard, update & show it
    for (let i = hazard.length - 1; i >= 0; i--) {
        hazard[i].draw();
        hazard[i].move();
        // Display the hazards and their behaviors


        let intersect = false; //set on false until collison occurs

        //loops through each hazard again and check if they intersect
        for (let j = 0; j < hazard.length; j++) {
            if (i != j && hazard[i].intersects(hazard[j])) {  //also prevent hazards from intersecting with themselves
                intersect = true; //sets intersect to true when conditions are met
            }
        }


        // splice hazards upon leaving canvas, running out of energy or running out of opacity
        if (hazard[i].x < -20 || hazard[i].energy < 0 || hazard[i].alpha < 0) {
            hazard.splice(i, 1);
        }


        //if intersetc is true, chance of pushing new hazard to array (reproduction)
        if (intersect && random(1) < 0.02) {
            let hazardbaby = new Hazard(hazard[i].x + random(-10, 10), hazard[i].y + random(-10, 10), random(5, 15), random(-1.5, 1.5), random(-1.5, 1.5), 200);
            hazard.push(hazardbaby);
        }
    }

    // Loop through each bacteria, update & show it
    for (let i = bacteria.length - 1; i >= 0; i--) {
        bacteria[i].grow();
        bacteria[i].spawnNew();
        bacteria[i].move();
        bacteria[i].draw();
        bacteria[i].ouch(hazard);
        bacteria[i].reproduction();
        // Display the bacteria and their behaviors

        //splice bacteria upon leaving the canvas
        if (bacteria[i].x < 0 || bacteria[i].x > 600 || bacteria[i].y > 600 || bacteria[i].y < 0) {
            bacteria.splice(i, 1);
        } else if (bacteria[i].lifespan < 0) { //splice bacteria upon growing too old
            bacteria.splice(i, 1);
        }
    }

    //draws text for bacteria and hazard populations
    push();
    textSize(20);
    fill(0);
    text("population of greens: " + bacteria.length, 350, 570);
    text("population of reds: " + hazard.length, 350, 545);
    pop();

}

/**
 * Define a class called bacteria
 */
class Bacteria {
    // The constructor runs when a new object is created
    constructor(x, y, size, growing) {
        this.x = x; // x position
        this.y = y; // y position
        this.size = size; // size of bacteria
        this.growing = growing; // growth rate  
        this.color = color(0, 216, 85); // color of hazard
        this.lifespan = random(200, 1000); // lifespan, bacteria dies when 0 is reached
        this.alpha = 200 // opacity, bacteria dies when 0 is reached
    }

    // increase size of bacteria based on it's growth rate
    grow() {
        this.size += this.growing;
    }

    //push new bacteria to the array when mouse pressed 
    spawnNew() {
        if (mouseIsPressed) {
            if (random(1) < 0.02) {
                let baby = new Bacteria(mouseX + random(-10, 10), mouseY + random(-10, 10), random(0, 10), this.growing, random(-1, 1), random(-1, 1));
                bacteria.push(baby);
            }
        }
    }

    //bacteria move in a shaky way
    move() {
        this.x += random(-5, 5);
        this.y += random(-5, 5);
        this.lifespan--;

        this.color.setAlpha(this.alpha); //sets bacteria opacity
        this.alpha -= random(0.008, 0.5);
    }

    //draws the bacteria
    draw() {
        noStroke();
        fill(this.color);
        ellipse(this.x, this.y, this.size);
    }

    //check collisions with hazards (eating)
    ouch(hazard) {

        //loops through hazards
        for (let b of hazard) {

            // Calculate distance between circles' centres
            const d = dist(this.x, this.y, b.x, b.y);
            // because if it is, they are overlapping
            const overlap = (d < this.size / 2 + b.size / 2);

            //if both overlap occurs and the bacteria size is relatively smaller than the hazard size
            if (overlap && this.size - 10 < b.size) {
                this.x = -1; //send bacteria off screen, causing a splice

                b.size += 0.2; //increases size of hazard
                b.energy += 2; //increases energy of hazard
                b.alpha += 1; //increases opacity of hazard

                if (b.energy > 300) {
                    b.energy = 300 //limit to the hazard energy
                }

                if (b.alpha > 300) {
                    b.alpha = 300 //limit to the hazard opacity
                }

                if (b.size > 100) {
                    b.x = -100; //send hazard off screen when too big, causing a splice

                }
            }

        }

    }
    //bacteria reproduces asexually when conditions are met
    reproduction() {
        //if bacteria is big enough but not too old
        if (this.size > 30 && this.lifespan > 500) {
            //push new bacteria to array
            let baby = new Bacteria(this.x + random(-10, 10), this.y + random(-10, 10), random(0, 10), this.growing, random(-1, 1), random(-1, 1));
            bacteria.push(baby);
        }

    }


}


/**
 * Define a class called hazard
 */
class Hazard {
    // The constructor runs when a new object is created
    constructor(x, y, size, velocityx, velocityy, energy) {
        this.x = x; // x position
        this.y = y; // y position
        this.size = size; // size of hazard
        this.color = color(255, 91, 45); // color of hazard
        this.velocityx = velocityx; // velocity value on x
        this.velocityy = velocityy; // velocity value on y
        this.energy = energy; // energy earned by eating, hazard dies when 0 is reached
        this.alpha = 200 // opacity, earned by eating, hazard dies when 0 is reached
    }


    //draw the hazards
    draw() {

        push();
        fill(this.color);
        ellipse(this.x, this.y, this.size);
    }

    //move the hazards, splices hazards upon leaving canvas
    move() {

        this.color.setAlpha(this.alpha); //sets bacteria opacity
        this.alpha -= 0.2; //opacity decreases over time

        //hazard x and y influnced by hazard velocities
        this.x += this.velocityx
        this.y += this.velocityy
        this.energy -= 0.2

        //check collison with "walls"
        if (this.x > width) {
            this.velocityx = this.velocityx * -1 //right wall
        }
        if (this.x < 0) {
            this.velocityx = this.velocityx * -1 //left wall
        }
        if (this.y > height) {
            this.velocityy = this.velocityy * -1 //upper wall
        }
        if (this.y < 0) {
            this.velocityy = this.velocityy * -1 //lower wall
        }
    }

    //reproduction
    intersects(otherhazard) {

        const d = dist(this.x, this.y, otherhazard.x, otherhazard.y);
        //if overlap occurs, and both hazards are big enough, and both hazards have enough opacity (energy)
        const overlap = (d < this.size / 2 + otherhazard.size / 2 && this.size > 30 && otherhazard.size > 30 && otherhazard.alpha > 50 && this.alpha > 50);

        //run intersect in draw loop
        if (overlap) {
            return true;
        } else {
            return false;
        }


    }


}

/**
 * Spawn hazards upon key pressed
 */
function keyPressed() {

    //pushe 2 new hazards to array
    for (let i = 0; i < 2; i++) {
        let hazardbaby = new Hazard(random(0, 600), random(0, 600), random(10, 35), random(-1.5, 1.5), random(-1.5, 1.5), 200);
        hazard.push(hazardbaby);
    }
}


