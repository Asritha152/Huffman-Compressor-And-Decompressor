import { Node } from './Compressor.js';

export class Decompressor {
  constructor(binArrayBuffer) {
    this.bin = new Uint8Array(binArrayBuffer);
    this.mappings = {};
    this.padding = 0;
    this.dataBytes = null;
    this.root = null;

    this.readHeader();
    this.buildHuffmanTree();
  }

  readHeader() {
    const headerLen = new DataView(this.bin.buffer).getUint32(0, false);
    const headerBytes = this.bin.slice(4, 4 + headerLen);
    const headerStr = new TextDecoder().decode(headerBytes);
    const header = JSON.parse(headerStr);

    this.mappings = header.mappings;
    this.padding = header.padding;
    this.dataBytes = this.bin.slice(4 + headerLen);
  }

  buildHuffmanTree() {
    this.root = new Node();

    for (const [char, code] of Object.entries(this.mappings)) {
      let node = this.root;
      for (let bit of code) {
        if (bit === '0') {
          if (!node.left) node.left = new Node();
          node = node.left;
        } else {
          if (!node.right) node.right = new Node();
          node = node.right;
        }
      }
      node.val = char; // leaf node
    }
  }


  dataBytesToBinaryString() {
    let binaryStr = '';
    for (let byte of this.dataBytes) {
      binaryStr += byte.toString(2).padStart(8, '0');
    }
    if (this.padding > 0) {
      binaryStr = binaryStr.slice(0, binaryStr.length - this.padding);
    }
    return binaryStr;
  }


  decode() {
    const binaryStr = this.dataBytesToBinaryString();
    let result = '';
    let node = this.root;

    for (let bit of binaryStr) {
      node = bit === '0' ? node.left : node.right;


      if (!node.left && !node.right) {
        result += node.val;
        node = this.root;
      }
    }

    return result;
  }
}
