# contact sheet: sheet.sh out a b c d (2x2) or more
o=$1;shift;n=$#;in="";for f in "$@";do in="$in -i shots/$f.jpg";done
c=2;r=$(((n+1)/2));lay="";fl="";for((i=0;i<n;i++));do fl="$fl[$i:v]scale=800:-1[s$i];";lay="$lay$([ $((i%2)) = 0 ]&&echo 0||echo w0)_$([ $((i/2)) = 0 ]&&echo 0||(for((j=0;j<i/2;j++));do printf 'h0+';done)|sed 's/+$//')|";done
s="";for((i=0;i<n;i++));do s="$s[s$i]";done
ffmpeg -loglevel error -y $in -filter_complex "$fl${s}xstack=inputs=$n:layout=${lay%|}" -q:v 4 shots/$o.jpg
