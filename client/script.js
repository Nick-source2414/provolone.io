//initialize socket.io
var socket = io();
const PlayerNames = ["purple","blue","orange","green","pink"]
//PlayerScores = [0,0,0,0,0]
const Colours = ["#bc01d5", "#007696", "#f08126", "#2d7d25", "#e21b35","#ffbf00"];
//initialize canvas
var canvas = document.getElementById("game");
const ctx = canvas.getContext("2d")

CanvasWidth =20
CanvasHeight = 20
PlayerSize = 50;
canvas.width = 2000//document.documentElement.clientWidth;
canvas.height = 1000//document.documentElement.clientHeight;
Collumns=(CanvasWidth/PlayerSize)-1; //BUG? SHOULD -playersize? FIXED?
Rows=(CanvasHeight/PlayerSize)-1;  //BUG? SHOULD -playersize? FIXED?
PossiblePositions = Collumns*Rows
//set canvas size

//document.getElementById("Leaderboard").innerHTML=PlayerNames;
//document.getElementById("Leaderboard").innerHTML=PlayerScores;

//join the game
socket.emit('newPlayer');
socket.on("map",(Map)=>{
  CanvasHeight=Map.CanvasHeight
  CanvasWidth=Map.CanvasWidth
  //document.getElementById("game").width = Map.CanvasWidth;
  //document.getElementById("game").height = Map.CanvasHeight;
  //ctx.beginPath();
  //ctx.fillStyle = "#525354";
  //ctx.fillRect(0, 0, CanvasWidth, CanvasHeight);
  //ctx.stroke();
  
  
  console.log("map recieved ",Map)
  for (i in Map.TileOwners) {
   
    for(j in Map.TileOwners[i]){
      var Target= new Object();
      Target.Colour=Map.TileOwners[i][j]
      Target.y=j*PlayerSize
      Target.x=i*PlayerSize
      Target.SizeX=PlayerSize
      Target.SizeY=PlayerSize
      //console.log(Target,i)
      drawPlayer(Target)

    }

    
    
    
  }

})
//Draw a player rectangle at x,y
function drawPlayer(player) {

  ctx.beginPath();
  ctx.fillStyle = player.Colour;
  ctx.fillRect(player.x, player.y, player.SizeX, player.SizeY);
  
  ctx.stroke();
  
  
  //draw player "after image"
  if(player.previousX!=player.x||player.previousY!=player.y){
    if(player.previousX!=null||player.previousY!=null){
      ctx.beginPath();
      ctx.fillStyle = player.AfterImage;
      ctx.fillRect(player.previousX, player.previousY,player.SizeX, player.SizeY);
      ctx.stroke();
    }
  }
    
}
function ChangeName(){
  socket.emit("NameChange",document.getElementById("UserName").value)
  console.log(document.getElementById("UserName"))
  
}
socket.on('Leaderboard',(Leaderboard) => {

  //document.getElementById("Leaderboard").innerHTML=Leaderboard.PlayerNames.join('  ');
  //document.getElementById("LeaderboardScores").innerHTML=Leaderboard.PlayerScores.join('     ');
  document.getElementById("Leaderboard").innerHTML=""
  for (let i = 0; i < (6); i++){
    
    NameText=document.createElement("div")
    
    NameText.innerHTML=(Leaderboard.PlayerNames[i]+":"+Leaderboard.PlayerScores[i]+" ")
    NameText.style.color=Colours[i]
    document.getElementById("Leaderboard").appendChild(NameText);
    
  }
})

//listen to the server and draw the players
var gamesate = null;
console.log("aooga")
// socket.on('RecieveTileData',(TileOwners) => {
  
//   for (let i = 0; i < PossiblePositions; i++) {
//     for(let I = 0; I < 6; I++){
//       console.log("gpppgaa")
//       if(TileOwners[i]==Colours[I])
//         console.log(TileOwners[i],Colours[I])
//         console.log(i,I)
//         console.log("WORKING",PlayerScores[I]+1)
//         PlayerScores[I] = (PlayerScores[I])+1
//         document.getElementById("LeaderboardScores").innerHTML=PlayerScores;
        
      
//     }
//   }
//   document.getElementById("Leaderboard").innerHTML="amogus";
//   document.getElementById("LeaderboardScores").innerHTML="amogus";
  
// })
/*socket.on('RecieveTileData',(TileOwners) => {
  
  for (i in TileOwners) {
    
    if(TileOwners[i]=="Empty"){
      ctx.beginPath();
      ctx.fillStyle = "#525354";
     
      //Row = i+((1/Rows)*-Rows)
      //Collumn = (i/Rows)+1
      //y = Row/PlayerSize
      //x = Collumn/PlayerSize
      RoundingTemp = i-Collumn
      
    }else{
      ctx.beginPath();
      ctx.fillStyle = TileOwners[i];
      Row = i+((1/Rows)*-Rows)
      Collumn = (i/Rows)+1
      y = Row/PlayerSize
      x = Collumn/PlayerSize
      
      ctx.fillRect(x,y,PlayerSize, PlayerSize);
      ctx.stroke();
    }
    
    
    
  }

})*/
socket.on('state', (gameState) => {
  //update local gamestate
  gamesate = gameState;
  //canvas.width = document.documentElement.clientWidth;
  //canvas.height = document.documentElement.clientHeight;
  //console.log(gameState)
  /*if (gameState.players.length==2){
    const player1 = gameState.players[0]
    const player2 = gameState.players[1]
    distance = player1.x-player2.xe
     if(distance-player1.sizeX<0){
      active=false;
     }

   }*/
  //clear the canvas
  //ctx.clearRect(0, 0, document.documentElement.clientWidth, document.documentElement.clientHeight)
  //draw the players that the server sent
  for (i in gameState.players) {
    
    drawPlayer(gameState.players[i])
    
    
  }
  
  
})
