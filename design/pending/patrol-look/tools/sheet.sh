o=$1; shift; n=$#; a=(); for f in "$@"; do a+=(-i $f); done; l=""; for ((i=0;i<n;i++)); do l+="[$i]scale=800:-1[v$i];"; done; for ((i=0;i<n;i++)); do l+="[v$i]"; done
p=""; for ((i=0;i<n;i++)); do p+="$((i%2*800))_$((i/2*475))"; ((i<n-1)) && p+="|"; done; ffmpeg -v error -y "${a[@]}" -filter_complex "${l}xstack=inputs=$n:layout=$p" -frames:v 1 $o
