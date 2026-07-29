//Initialize the server
var app = require("express")();
const { Console } = require("console");
var express = require("express");
var path = require("path");
const { emit } = require("process");
var http = require("http").createServer(app);
var io = require("socket.io")(http);
//Serve the /client folder
var htmlPath = path.join(__dirname, "client");
app.use(express.static(htmlPath));
const Colours = ["#bc01d5", "#007696", "#f08126", "#2d7d25", "#e21b35","#ffbf00"];
const AfterImages = ["#e09ae9", "#68b7cc", "#f7b783", "#76b570", "#e06777","#f7eba0"];
const PlayerNames = ["Purple", "Blue", "Orange", "Green", "Pink", "Yellow"];
const ScoresTemp = [0, 0, 0, 0, 0 ,0];
//These are boundaries
const canvasWidth = 2000;
const canvasHeight = 1000;
PlayerSize = 50;
Collumns = canvasWidth / PlayerSize; //BUG? SHOULD -playersize? FIXED?
Rows = canvasHeight / PlayerSize; //BUG? SHOULD -playersize? FIXED?
PossiblePositions = Collumns * Rows;
console.log(Collumns, Rows, PossiblePositions);
TileOwners = [];
EmptyRow = [];
console.log(TileOwners);
PlayerCount=0
UsedColours=[]
for (let i = 0; i < Rows; i++) {
  
  EmptyRow.push("#000000");
  
  
}
console.table(EmptyRow);
for (let i = 0; i < Collumns; i++) {
  TileOwners.push(EmptyRow.slice());
}
console.table(TileOwners);
console.table(TileOwners[1]);

//Variable that stores the players
const gameState = {
  players: {},
};
map = {
  canvasWidth: canvasWidth,
  canvasHeight: canvasHeight,
  TileOwners: TileOwners,
};
Leaderboard = {
  PlayerRanking: AfterImages,
  PlayerScores: ScoresTemp,
  PlayerNames: PlayerNames
};

//Function that is called whenever someone joins
io.on("connection", (socket) => {
  socket.on("newPlayer", () => {
    //Someone joined!
    //check colour availability
    map.TileOwners = TileOwners;
    io.sockets.emit("map", map);
    gameState.players[socket.id] = {
      x: Math.floor(Math.random() * (canvasWidth / PlayerSize)) * PlayerSize,
      y: Math.floor(Math.random() * (canvasHeight / PlayerSize)) * PlayerSize,
      SizeX: PlayerSize,
      SizeY: PlayerSize,
      previousX: null,
      previousY: null,
      Active: true,
      Colour: "#000000",
      AfterImage: null,
      PlayerName: null,
    };
    PlayerCount = 0;
    
    for (i in gameState.players) {
      PlayerCount += 1;
    }
    for (i in Colours){
      if(!UsedColours.includes(Colours[i])){
        PlayerInit = gameState.players[socket.id];
        PlayerInit.Colour = Colours[i];
        UsedColours.push(PlayerInit.Colour)
        PlayerInit.AfterImage = AfterImages[i];
        PlayerInit.PlayerName = PlayerNames[i];
        console.log(Colours[i],"assigned")
      break;
      }else{
        console.log(Colours[i],"is taken")
      }
      
    }
    console.log(gameState.players[socket.id].Colour)
    
  });

  socket.on("playerMovement", (playerMovement) => {
    //Someone Moved!

    const player = gameState.players[socket.id];
    //console.log(Math.floor(Math.random()*11)*50)
    try {
      //player.active==false;

      player.previousX = player.x;
      player.previousY = player.y;
      //Use the object to move the players coordinates
      if (playerMovement.left && player.x > 0) {
        player.x -= player.SizeX;
      }
      if (playerMovement.right && player.x < canvasWidth - (player.SizeX)) {
        player.x += player.SizeX;
      }

      if (playerMovement.up && player.y > 0) {
        player.y -= player.SizeY;
      }
      if (playerMovement.down && player.y < canvasHeight - (player.SizeY)) {
        player.y += player.SizeY;
      }

      Row = player.y / PlayerSize;
      Collumn = player.x / PlayerSize;

      //console.log(Row,Collumn)
      //TileOwners[Collumn+((Row-1)*Collumns)]=[player.x,player.y,player.AfterImage];
      //console.log(TileOwners[Collumn][Row])
      //console.log(player.AfterImage)
      TileOwners[Collumn][Row] = player.AfterImage;

      //console.log(player)
      //console.table(TileOwners)
      //console.log(Row,Collumn)
      //console.log(TileOwners[Collumn+((Row-1)*Collumns)])
    } catch {
      console.log("player x undefined probs");
    }
    
  });
  socket.on("NameChange",(name)=>{
    console.log(name)
    gameState.players[socket.id].PlayerName=name
    Leaderboard.PlayerNames[Colours.indexOf(gameState.players[socket.id].Colour)]=name
  });
  socket.on("disconnect", () => {
    //When someone leaves, remove them from the gamestate
    console.log(socket.id)
    console.log(UsedColours)
    UsedColours.splice(UsedColours.indexOf(gameState.players[socket.id].Colour),1)
    console.log(UsedColours)
    delete gameState.players[socket.id];
    
    //gameState.players.splice(socket.id,1)
    //console.log(gameState.players.Colour.map,"test")
  });
});

setInterval(() => {
  io.sockets.emit("state", gameState);
  io.sockets.emit("map", map)

}, 1000 / 5);
setInterval(() => {
  //console.log("looping")]
  //console.table(ScoresTemp)
  Leaderboard.PlayerScores=[0,0,0,0,0,0]
  for(i in TileOwners){
    //console.log(i)
    for(j in TileOwners[i]){
      for(k in Leaderboard.PlayerRanking){
        //console.log("we made it this far")
        //console.log(Leaderboard.PlayerRanking[k],TileOwners[i][j])
        if(Leaderboard.PlayerRanking[k]==TileOwners[i][j]){
          //console.log("we made it this far??????????")
          Leaderboard.PlayerScores[k]=Leaderboard.PlayerScores[k]+1
          //console.table(Leaderboard.PlayerScores)
        }
      }
    }
  }

  Leaderboard.playerCount=PlayerCount
  io.sockets.emit("Leaderboard", Leaderboard);
}, 1000 / 1);

//Start the server on port 3000
const PORT = process.env.PORT || 3000;

http.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
});
//http.listen(80,"192.168.0.39");
