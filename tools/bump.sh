#!/bin/sh
# Versiyani oshirish: tools/bump.sh 49 50
sed -i "s/?v=$1\b/?v=$2/g" *.js index.html
