    /* PLATEFORME DE JEU */
    // Créer le canvas
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    canvas.width = document.documentElement.clientWidth;
    canvas.height = document.documentElement.clientHeight;
    document.querySelector("#gameBox").appendChild(canvas);
    let replayBtn = document.querySelector("#replay");
    let panneauMessage = document.querySelector("#message");
    let victorybg = document.querySelector(".win");
    const chat = document.querySelector(".chat");
    // const boitegagnant = document.querySelector(".boitegagnant");
    let loading = document.querySelector("#loading");
    let commencer = document.querySelector("#commencer");
    let winText = document.querySelector("#winText");


    // sons
    let joue = false;
    let beat = document.getElementById("beat");
    let son1 = document.getElementById("poisson");
    let son2 = document.getElementById("whale");
    let rejouerSon = document.getElementById("rejouerSon");

    /* VARIABLES */

    let current_energy = 100;
    let energy_loss_per_tick = 1;
    let energy_gain_per_goodie = 20;
    let energy_loss_per_baddie = 30;
    let goodies_speed = 2;
    let baddies_speed = 2;
    let goodies_number = 0;
    let goodieInterval;
    let baddieInterval;
    let baddies = [];


    /* SPRITES */
    // Image d'arrière-plan
    let bgImage = new Image();
    bgImage.src = "img/game/bg1.png";
    let bgX = 0;
    let bgSpeed = 1;

    // Estampe gagnant
    let winImage = new Image();
    winImage.src = ""

    // Image du joueur
    let playerImage = new Image();
    playerImage.src = "img/game/chatblancvole.png";

    // Image des goodies - invicibilite
    let goodyImage2 = new Image();
    goodyImage2.src = "img/game/potiondeinvincibilite.png";

    // Image des goodies - soins
    let goodyImage1 = new Image();
    goodyImage1.src = "img/game/potiondesoin.png";

    // Image des goodies - score
    let goodyImage = new Image();
    goodyImage.src = "img/game/etoile.png";

    // Image des baddies
    let baddieImage = new Image();
    baddieImage.src = "img/game/oiseau.png";

    let goodyImages = [
        goodyImage,
        goodyImage1,
        goodyImage2
    ];

    let baddieFrameWidth = 128;
    let baddieFrameHeight = 128;
    let baddieFrameCount = 4;

    function getRandomIntInclusive(min, max) {
    const minCeiled = Math.ceil(min);
    const maxFloored = Math.floor(max);
    return Math.floor(Math.random() * (maxFloored - minCeiled + 1) + minCeiled);
    }

    /* ÉTAT INITIAL : INIT */
    const init = function () {
        //Mettre le joueur au centre
        player.x = canvas.width * .3;
        player.y = (canvas.height - player.height) / 2;

        goodies = [];
        baddies = [];

    goodieInterval = setInterval(function(){
        let random = Math.random();
        let selectedImage;
            if (random <0.7) {
                selectedImage = goodyImage;
            }
            else if (random <0.8){
                selectedImage = goodyImage1;
            }
            else {
                selectedImage = goodyImage2;
            }

    let newGoody = {
        width: 64,
        height: 64,
        image:selectedImage
    };

    goodies.push(newGoody);

        let _x = getRandomIntInclusive(
            canvas.width * .5,
            canvas.width - goodies[goodies.length-1].width
        );

        let _y = getRandomIntInclusive(
            goodies[goodies.length-1].height * 2,
            canvas.height - goodies[goodies.length-1].height * 2
        );

        goodies[goodies.length-1].x = _x;
        goodies[goodies.length-1].y = _y;

    }, 2000);

    baddieInterval = setInterval(function(){
    let newBaddie = {
        width: 128,
        height: 128,
        currentFrame: 0,
        frameTimer: 0
    };

    baddies.push(newBaddie);

    let _x = canvas.width;
    let _y = getRandomIntInclusive(baddies[baddies.length-1].height * 2, canvas.height - baddies[baddies.length-1].height * 2);

        baddies[baddies.length-1].x = _x;
        baddies[baddies.length-1].y = _y;
    }, 2000);

        main(); //lancer la boucle
    };

    /* BOUCLE PRINCIPALE : MAIN */
    // dessiner les éléments
    const main = function () {
        goodies_speed += 0.001;
        baddies_speed += 0.001;
    current_energy -= energy_loss_per_tick / 60;

        if (checkFail()) {
            render("win"); //affichage gagnant vrai
        }
        else {
            //Pas encore gagné, jouer le jeu
            //déplacer le joueur
            if (player.y > 0 && player.y < canvas.height - player.height) {
                player.y += vY
            }
            else {
                player.y -= vY;
                vY = -vY; //bounce
            }
            // GOODIES
            goodies.forEach((element, index, array) => {
                element.x -= goodies_speed;

                if (element.x <= 0){
                    array.splice(index,1);
                }
            });
            //vérifier les collisions
            for (let i in goodies) {
                if (checkCollision(player,goodies[i])) {
                    // ENERGY
                    current_energy += energy_gain_per_goodie;
                    son1.play();
                    goodies_number++;
                    goodies.splice(i,1);
                }
            }

        // BADDIES
    baddies.forEach((element, index, array) => {

        // Move baddie
        element.x -= baddies_speed;

        // Animate sprite
        element.frameTimer++;

        if (element.frameTimer >= 8) {
            element.currentFrame++;

            if (element.currentFrame >= baddieFrameCount) {
                element.currentFrame = 0;
            }

            element.frameTimer = 0;
        }

        if (element.x <= 0) {
            array.splice(index, 1);
        }
    });
            //vérifier les collisions
            for (let i in baddies) {
                if (checkCollision(player,baddies[i])) {
                    // ENERGY
                    current_energy-=energy_loss_per_baddie;
                    son2.play();
                    baddies.splice(i,1);
                }
            }

            render();
            window.requestAnimationFrame(main);
        }
    };

    /* OBJETS GLOBAUX */
    const player = {
        speed: 5,
        width: 0,
        height: 0
    };

    commencer.disabled = true;

    playerImage.onload = function() {
        player.width = playerImage.naturalWidth;
        player.height = playerImage.naturalHeight;
        commencer.disabled = false;
    };

    // Variables de vitesse
    let vX = 0;
    let vY = 0;

    /* CONTRÔLES */
    // Gérer les commandes tactiles
    addEventListener("touchstart", function (e) {
        let playerTouchY = e.touches[0].clientY;
        let hScreen = screen.height;

        if (playerTouchY > hScreen*.5) {
        vY = player.speed;
        }
        else {
            vY = -player.speed;
        }
    }, false);


    addEventListener("touchend", function (e) {
        vY = 0;
    }, false);

    // Gérer les commandes du clavier
    addEventListener("keydown", function (e) {
        //Touches
        if (e.key == "ArrowUp") { // FLECHE HAUT
            vX = 0;
            vY = -player.speed;
        }
        if (e.key == "ArrowDown") { // FLECHE BAS
            vX = 0;
            vY = player.speed;
        }
    }, false);

    // Detecting when you let go of keyoard
    addEventListener("keyup", function (e) {
        if (e.key == "ArrowUp") { // FLECHE HAUT
            vY = 0;
        }
        if (e.key == "ArrowDown") { // FLECHE BAS
            vY = 0;
        }
    }, false);

    // variable pour contenir les goddies, un array
    let goodies = []; 

    /* AFFICHAGE : RENDER */
    const render = function (s) {
        //Nettoyer l’écran/canvas sur chaque tic
        ctx.clearRect(0,0,canvas.width, canvas.height);

        if (s == "win") {  // statut: on a gagné, afficher le cadre gagnant
            if (winImage.complete) {

            }
            ctx.fillText("Poisson Consumés : " + Math.round(goodies_number), (canvas.width - winImage.width)/2,
                    (canvas.height - winImage.height)/2 + 100);
        }
        else {  // sinon, afficher le jeu
            if (bgImage.complete && bgImage.naturalWidth > 0) {
            drawBackground();
    }
    if (playerImage.complete && playerImage.naturalWidth > 0) {
        ctx.drawImage(
            playerImage,
            player.x,
            player.y
        );
    }
            if (goodyImage.complete) {
                for (let i in goodies) {
                    ctx.drawImage(
                        goodies[i].image,
                        goodies[i].x,
                        goodies[i].y,
                        goodies[i].width,
                        goodies[i].height
    );
                }
            }
    if (baddieImage.complete && baddieImage.naturalWidth > 0) {

        for (let i in baddies) {

            let sourceX = baddies[i].currentFrame * baddieFrameWidth;

            ctx.drawImage(
                baddieImage,

                sourceX,  // Position X in sprite sheet
                0,        // Position Y in sprite sheet
                baddieFrameWidth,
                baddieFrameHeight,

                baddies[i].x,
                baddies[i].y,
                baddies[i].width,
                baddies[i].height
            );
        }
    }
        
            //Label
            ctx.fillStyle = "rgb(219, 226, 123)";
            ctx.font = "14px monospace"; //peut être une fonte CSS
            ctx.fillText("Energie restants : " + Math.round(current_energy), 32, 32);
            ctx.fillText("Etoile Consumées : " + Math.round(goodies_number), 32, 64);
        }
    };

    /* AUTRES FONCTIONS */

    const drawBackground = function () {

        bgX -= bgSpeed;

        if (bgX <= -canvas.width) {
            bgX = 0;
        }

        ctx.drawImage(bgImage, bgX, 0, canvas.width, canvas.height);
        ctx.drawImage(bgImage, bgX + canvas.width, 0, canvas.width, canvas.height);

    };

    //Fonction générique pour vérifier les collisions
    const checkCollision = function (obj1,obj2) {
        return (obj1.x < (obj2.x + obj2.width) &&
            (obj1.x + obj1.width) > obj2.x &&
            obj1.y < (obj2.y + obj2.height) &&
            (obj1.y + obj1.height) > obj2.y
        );
    };

    //Vérifiez si nous avons gagné
    const checkFail = function () {
        if (current_energy <= 0){
            victorybg.style.opacity = "1";
            victorybg.style.pointerEvents="auto";
            victorybg.style.color = "rgb(255, 255, 255)";
            victorybg.style.backgroundColor = "rgb(0, 0, 0)";

            winText.textContent = " Consommé " + Math.round(goodies_number) + " étoiles.";

            clearInterval(goodieInterval);
            clearInterval(baddieInterval);

            // boitegagnant.animate(
            //     [
            //         // Start position (above the final spot)
            //         { transform: 'translateY(-100px)', opacity: 0 },
            //         // End position (normal spot)
            //         { transform: 'translateY(0px)', opacity: 1 }
            //     ],
            //     {
            //         duration: 500, // duration in milliseconds
            //         easing: 'ease-out',
            //         fill: 'forwards' // keeps the final state
            //     }
            // );
            return true;
        }
        return false;

    };


    commencer.addEventListener("click", function() {

        loading.classList.add("cache");

        init();

    });
    // Jouer encore
    replayBtn.addEventListener("click", function(e) {

        e.preventDefault();

        // Cacher l'écran gagnant
        victorybg.style.opacity = "0";
        victorybg.style.pointerEvents = "none";
        victorybg.style.backgroundColor = "rgb(0, 0, 0)";
        victorybg.style.color = "rgb(255, 255, 255)";

        // Réinitialiser les variables
        current_energy = 100;
        goodies_number = 0;

        goodies = [];
        baddies = [];

        goodies_speed = 2;
        baddies_speed = 2;

        vX = 0;
        vY = 0;

        // Réinitialiser le joueur
        player.x = canvas.width * .3;
        player.y = (canvas.height - player.height) / 2;

        // Arrêter les anciens intervalles
        clearInterval(goodieInterval);
        clearInterval(baddieInterval);

        init();

    });
