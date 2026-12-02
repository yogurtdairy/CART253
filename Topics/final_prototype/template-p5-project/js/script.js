
"use strict";

let bacteria = [];

let hazard = [];


function setup() {

    createCanvas(600, 600);
    bacteria.push(new Bacteria(100, 100, 10, 0.05));

    hazard.push(new Hazard(200, 200, 50, 1, 1, 200));


}

function draw() {
    background(255);

    console.log(bacteria.length);



    for (let i = hazard.length - 1; i >= 0; i--) {
        hazard[i].draw();
        hazard[i].move();


        let intersect = false;

        for (let j = 0; j < hazard.length; j++) {
            if (i != j && hazard[i].intersects(hazard[j])) {
                intersect = true;
            }
        }



        if (hazard[i].x < -20 || hazard[i].energy < 0 || hazard[i].alpha < 0) {
            hazard.splice(i, 1);
        }

        if (intersect && random(1) < 0.02) {
            let hazardbaby = new Hazard(hazard[i].x + random(-10, 10), hazard[i].y + random(-10, 10), random(5, 15), random(-1.5, 1.5), random(-1.5, 1.5), 200);
            hazard.push(hazardbaby);
        }
    }

    for (let i = bacteria.length - 1; i >= 0; i--) {
        bacteria[i].grow();
        bacteria[i].spawnNew();
        bacteria[i].move();
        bacteria[i].draw();
        bacteria[i].ouch(hazard);
        bacteria[i].reproduction();

        if (bacteria[i].x < 0 || bacteria[i].x > 600 || bacteria[i].y > 600 || bacteria[i].y < 0) {
            bacteria.splice(i, 1);
        } else if (bacteria[i].lifespan < 0) {
            bacteria.splice(i, 1);
        }
    }

    push();
    textSize(20);
    fill(0);
    text("population of greens: " + bacteria.length, 350, 570);
    text("population of reds: " + hazard.length, 350, 545);
    pop();

}


for (let i = 0; i < bacteria.length; i++) {
    bacteria[i].grow();
    bacteria[i].spawnNew();
    bacteria[i].move();
    bacteria[i].draw();
    bacteria[i].ouch(hazard);
    bacteria[i].reproduction();



    if (bacteria[i].x < 0 || bacteria[i].x > 600 || bacteria[i].y > 600 || bacteria[i].y < 0) {
        bacteria.splice(i, 1);
    } else if (bacteria[i].lifespan < 0) {
        bacteria.splice(i, 1);
    }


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

    grow() {
        this.size += this.growing;


    }

    spawnNew() {
        if (mouseIsPressed) {
            if (random(1) < 0.02) {
                let baby = new Bacteria(mouseX + random(-10, 10), mouseY + random(-10, 10), random(0, 10), this.growing, random(-1, 1), random(-1, 1));
                bacteria.push(baby);
            }
        }
    }

    move() {
        this.x += random(-5, 5);
        this.y += random(-5, 5);
        this.lifespan--;

        this.color.setAlpha(this.alpha);
        this.alpha -= random(0.008, 0.5);
    }

    draw() {
        noStroke();
        fill(this.color);
        ellipse(this.x, this.y, this.size);
    }

    ouch(hazard) {

        for (let b of hazard) {

            const d = dist(this.x, this.y, b.x, b.y);
            const overlap = (d < this.size / 2 + b.size / 2);

            if (overlap && this.size - 10 < b.size) {
                this.x = -1;

                b.size += 0.2;
                b.energy += 2;
                b.alpha += 1;

                if (b.energy > 300) {
                    b.energy = 300
                }

                if (b.alpha > 300) {
                    b.alpha = 300
                }

                if (b.size > 100) {
                    b.x = -100;

                }
            }

        }

    }

    reproduction() {
        if (this.size > 30 && this.lifespan > 500) {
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


    draw() {

        push();
        fill(this.color);
        ellipse(this.x, this.y, this.size);
    }

    move() {

        this.color.setAlpha(this.alpha);
        this.alpha -= 0.2;


        this.x += this.velocityx
        this.y += this.velocityy
        this.energy -= 0.2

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

    intersects(otherhazard) {

        const d = dist(this.x, this.y, otherhazard.x, otherhazard.y);
        const overlap = (d < this.size / 2 + otherhazard.size / 2 && this.size > 30 && otherhazard.size > 30 && otherhazard.alpha > 50 && this.alpha > 50);

        if (overlap) {
            return true;
        } else {
            return false;
        }


    }


}

function keyPressed() {


    for (let i = 0; i < 2; i++) {
        let hazardbaby = new Hazard(random(0, 600), random(0, 600), random(10, 35), random(-1.5, 1.5), random(-1.5, 1.5), 200);
        hazard.push(hazardbaby);
    }
}


