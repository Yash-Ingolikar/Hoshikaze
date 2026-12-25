i="";for n in 1 2 3 4 5 6;do f=shots/$1$n.jpg;[ -f $f ]||f=shots/S1.jpg;i="$i -i $f";done
ffmpeg -loglevel error -y $i -filter_complex "[0]scale=640:400[a];[1]scale=640:400[b];[2]scale=640:400[c];[3]scale=640:400[d];[4]scale=640:400[e];[5]scale=640:400[f];[a][b][c][d][e][f]xstack=inputs=6:layout=0_0|w0_0|w0+w0_0|0_h0|w0_h0|w0+w0_h0" shots/$2.jpg
